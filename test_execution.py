"""Tests for execution.py against a simulated exchange (no network, no money).
Run: python test_execution.py"""
import logging
import ccxt
from execution import execute

logging.basicConfig(level=logging.WARNING)


class FakeExchange:
    """Minimal ccxt-like exchange. fill_plan: fraction of each new limit order that fills, in order.
    reject_first: post-only rejection on the first limit order."""
    def __init__(self, fill_plan, reject_first=False, cash=10_000.0, coins=None, min_cost=5.0):
        self.fill_plan, self.reject_first = list(fill_plan), reject_first
        self.bal = {'USDT': cash, 'BTC': 0.0, **(coins or {})}
        self.orders, self.n, self.min_cost, self.log = {}, 0, min_cost, []
        self.bid, self.ask = 99.9, 100.1

    def market(self, sym):
        return {'limits': {'amount': {'min': 0.0001}, 'cost': {'min': self.min_cost}}}

    def amount_to_precision(self, sym, a):
        return f'{int(a * 1e6) / 1e6:.6f}'

    def price_to_precision(self, sym, p):
        return f'{p:.2f}'

    def fetch_order_book(self, sym, limit=5):
        self.bid += 0.05; self.ask += 0.05                    # price drifts a little each look
        return {'bids': [[self.bid, 1]], 'asks': [[self.ask, 1]]}

    def fetch_balance(self):
        return {'free': dict(self.bal), 'total': dict(self.bal)}

    def _settle(self, side, base, amt, price):
        if side == 'buy':
            self.bal['USDT'] -= amt * price; self.bal[base] = self.bal.get(base, 0) + amt
        else:
            self.bal['USDT'] += amt * price; self.bal[base] -= amt

    def create_order(self, sym, typ, side, amt, price=None, params=None):
        base = sym.split('/')[0]
        self.n += 1
        oid = str(self.n)
        if typ == 'limit':
            assert params and params.get('postOnly'), 'limit orders must be post-only'
            if self.reject_first:
                self.reject_first = False
                raise ccxt.OrderImmediatelyFillable('post-only would take liquidity')
            frac = self.fill_plan.pop(0) if self.fill_plan else 0.0
            f = round(amt * frac, 6)
            self._settle(side, base, f, price)
            self.orders[oid] = {'id': oid, 'status': 'closed' if frac >= 1 else 'open', 'filled': f, 'average': price}
            self.log.append(('limit', side, amt, price, f))
        else:
            p = self.ask if side == 'buy' else self.bid
            self._settle(side, base, amt, p)
            self.orders[oid] = {'id': oid, 'status': 'closed', 'filled': amt, 'average': p}
            self.log.append(('market', side, amt, p, amt))
        return {'id': oid}

    def fetch_order(self, oid, sym):
        return dict(self.orders[oid])

    def cancel_order(self, oid, sym):
        if self.orders[oid]['status'] == 'closed':
            raise ccxt.OrderNotFound('already filled')
        self.orders[oid]['status'] = 'canceled'


EC = {'order_type': 'limit', 'wait_seconds': 0, 'max_attempts': 4, 'fallback_market': True}
nosleep = lambda s: None
BUY = [{'symbol': 'BTC/USDT', 'side': 'buy', 'quote': 1000.0, 'amount': 10.0}]


def check(name, cond):
    print(('OK   ' if cond else 'FEJL ') + name)
    assert cond, name


# 1. filled at once as maker
ex = FakeExchange([1.0]); r = execute(ex, BUY, EC, 'USDT', sleep=nosleep)[0]
check('fyldt med det samme som maker', r['maker'] == 10.0 and r['market'] == 0 and len(ex.log) == 1)
check('køb lagt på bedste bud (ikke udbud)', ex.log[0][3] < 100.1)

# 2. partial fills, re-posted for the remainder only
ex = FakeExchange([0.5, 0.5, 1.0]); r = execute(ex, BUY, EC, 'USDT', sleep=nosleep)[0]
check('delvise fyld: kun resten lægges igen', [round(x[2], 4) for x in ex.log] == [10.0, 5.0, 2.5])
check('delvise fyld: alt fyldt som maker', abs(r['filled'] - 10) < 1e-6 and r['market'] == 0)

# 3. post-only rejection is retried
ex = FakeExchange([1.0], reject_first=True); r = execute(ex, BUY, EC, 'USDT', sleep=nosleep)[0]
check('post-only-afvisning prøves igen', r['maker'] == 10.0)

# 4. never filled -> market fallback for the rest
ex = FakeExchange([0.0] * 4); r = execute(ex, BUY, EC, 'USDT', sleep=nosleep)[0]
check('ingen fyld: rest som markedsordre efter 4 forsøg', r['market'] == 10.0 and ex.log[-1][0] == 'market' and len(ex.log) == 5)

# 5. fallback off -> rest left for tomorrow
ex = FakeExchange([0.25] + [0.0] * 3); r = execute(ex, BUY, {**EC, 'fallback_market': False}, 'USDT', sleep=nosleep)[0]
check('fallback slået fra: ingen markedsordre', r['market'] == 0 and all(x[0] == 'limit' for x in ex.log))

# 6. buy capped by free cash
ex = FakeExchange([1.0], cash=500.0); r = execute(ex, BUY, EC, 'USDT', sleep=nosleep)[0]
check('køb begrænset af ledige kontanter', r['filled'] < 5.0 and ex.bal['USDT'] >= 0)

# 7. sell capped by holdings, sells first so cash funds the buy
ex = FakeExchange([1.0, 1.0], cash=0.0, coins={'ETH': 3.0})
orders = [{'symbol': 'ETH/USDT', 'side': 'sell', 'quote': 500.0, 'amount': 5.0},
          {'symbol': 'BTC/USDT', 'side': 'buy', 'quote': 250.0, 'amount': 2.5}]
res = execute(ex, orders, EC, 'USDT', sleep=nosleep)
check('salg begrænset af beholdning', abs(res[0]['filled'] - 3.0) < 1e-6 and ex.bal['ETH'] >= 0)
check('salg før køb: provenu betaler købet', res[1]['filled'] > 2.4 and ex.bal['USDT'] >= 0)

# 8. below exchange minimum -> nothing sent
ex = FakeExchange([1.0]); r = execute(ex, [{'symbol': 'BTC/USDT', 'side': 'buy', 'quote': 3.0, 'amount': 0.03}], EC, 'USDT', sleep=nosleep)[0]
check('under børsens minimum: intet sendt', ex.log == [] and r['filled'] == 0)

# 9. dry-run sends nothing
ex = FakeExchange([1.0]); execute(ex, BUY, EC, 'USDT', dry_run=True, sleep=nosleep)
check('dry-run sender intet', ex.log == [])
print('Alle tests bestået')
