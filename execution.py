"""Order execution with post-only limit orders (maker fees) and a market-order fallback.

For each order:
  1. Read the order book and place a post-only limit order at the best bid (buy) or best ask (sell).
     Post-only means the exchange rejects it instead of filling it as a taker.
  2. Wait `wait_seconds`. If it is not completely filled, cancel it and re-post the remaining amount
     at the new best price. Partial fills are kept.
  3. After `max_attempts`, the rest is sent as a market order if `fallback_market` is true,
     otherwise it is left for tomorrow's run.
Sells run before buys so the cash from sells can pay for the buys.
"""
import logging
import time

log = logging.getLogger('trendbot')

DEFAULTS = {'order_type': 'limit', 'wait_seconds': 45, 'max_attempts': 8, 'fallback_market': True}


def _limits(ex, sym):
    lim = ex.market(sym).get('limits', {})
    return (lim.get('amount', {}) or {}).get('min') or 0.0, (lim.get('cost', {}) or {}).get('min') or 0.0


def _tradable_amount(ex, sym, amount, price):
    """Round to exchange precision; return 0 if below the exchange minimums."""
    if amount <= 0:
        return 0.0
    amt = float(ex.amount_to_precision(sym, amount))
    min_amt, min_cost = _limits(ex, sym)
    if amt <= 0 or amt < min_amt or (min_cost and amt * price < min_cost):
        return 0.0
    return amt


def _best(ex, sym):
    ob = ex.fetch_order_book(sym, 5)
    return ob['bids'][0][0], ob['asks'][0][0]


def work_order(ex, sym, side, amount, ec, sleep=time.sleep):
    """Fill `amount` (base currency) as maker where possible. Returns a result dict."""
    import ccxt
    filled = cost = maker = 0.0
    for attempt in range(1, ec['max_attempts'] + 1):
        bid, ask = _best(ex, sym)
        price = float(ex.price_to_precision(sym, bid if side == 'buy' else ask))
        amt = _tradable_amount(ex, sym, amount - filled, price)
        if amt == 0:
            break
        try:
            order = ex.create_order(sym, 'limit', side, amt, price, {'postOnly': True})
        except ccxt.InvalidOrder as e:                       # e.g. post-only would have crossed the spread
            log.info('  %s %s forsøg %d afvist (%s), prøver igen', side, sym, attempt, str(e)[:80])
            sleep(2)
            continue
        log.info('  %s %s limit %.8f @ %s (forsøg %d)', side, sym, amt, price, attempt)
        sleep(ec['wait_seconds'])
        od = ex.fetch_order(order['id'], sym)
        if od['status'] not in ('closed', 'canceled'):
            try:
                ex.cancel_order(order['id'], sym)
            except ccxt.OrderNotFound:                        # filled between fetch and cancel
                pass
            od = ex.fetch_order(order['id'], sym)
        f = float(od.get('filled') or 0)
        filled += f
        maker += f
        cost += f * float(od.get('average') or price)
        if amount - filled <= amount * 0.001:
            break
    market = 0.0
    if ec['fallback_market']:
        bid, ask = _best(ex, sym)
        ref = ask if side == 'buy' else bid
        amt = _tradable_amount(ex, sym, amount - filled, ref)
        if amt > 0:
            log.info('  %s %s rest %.8f som markedsordre', side, sym, amt)
            od = ex.create_order(sym, 'market', side, amt)
            f = float(od.get('filled') or amt)
            market = f
            filled += f
            cost += f * float(od.get('average') or ref)
    res = {'symbol': sym, 'side': side, 'wanted': amount, 'filled': filled,
           'avg_price': cost / filled if filled else None, 'maker': maker, 'market': market}
    log.info('  %s %s færdig: %.8f af %.8f fyldt (maker %.0f %%), snitpris %s', side, sym, filled, amount,
             100 * maker / filled if filled else 0, f"{res['avg_price']:.6g}" if filled else '-')
    return res


def execute(ex, orders, ec, quote, dry_run=False, sleep=time.sleep):
    """orders: list of {'symbol','side','quote','amount'} with sells first. Returns list of results."""
    ec = {**DEFAULTS, **(ec or {})}
    results = []
    for o in orders:
        sym, side = o['symbol'], o['side']
        bid, ask = _best(ex, sym)
        amount = o['amount']
        if side == 'buy':                                    # never spend more cash than is free
            free = float(ex.fetch_balance().get('free', {}).get(quote) or 0)
            amount = min(amount, free * 0.995 / ask)
        else:                                                # never sell more than we hold
            free = float(ex.fetch_balance().get('free', {}).get(sym.split('/')[0]) or 0)
            amount = min(amount, free)
        if dry_run:
            px = bid if side == 'buy' else ask
            log.info('DRY-RUN %s %s %.8f som %s @ %s (~%.2f %s)', side, sym, amount,
                     'post-only limit' if ec['order_type'] == 'limit' else 'markedsordre', px, amount * px, quote)
            continue
        if ec['order_type'] == 'market':
            amt = _tradable_amount(ex, sym, amount, ask if side == 'buy' else bid)
            if amt > 0:
                od = ex.create_order(sym, 'market', side, amt)
                results.append({'symbol': sym, 'side': side, 'wanted': amount, 'filled': float(od.get('filled') or amt),
                                'avg_price': od.get('average'), 'maker': 0.0, 'market': amt})
            continue
        results.append(work_order(ex, sym, side, amount, ec, sleep))
    return results
