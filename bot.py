"""Trendkurv live bot. Run once a day, shortly after 00:00 UTC (when the daily candle has closed).

  python bot.py                    # PAPER (default): simulated portfolio in state_paper.json, no orders sent
  python bot.py --dry-run --live   # connect with your API keys, print the orders, send nothing
  python bot.py --live             # send real market orders

Live mode needs API keys in environment variables (never in the code):
  TRENDBOT_API_KEY, TRENDBOT_API_SECRET   (give the key trade rights only, NO withdrawal rights)

Settings are in config.json. Live orders are post-only limit orders with a market fallback (execution.py).
"""
import argparse
import json
import logging
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

from execution import execute
from strategy import target_weights, apply_buffer, clean, LOOKBACKS, HISTORY_DAYS

HERE = Path(__file__).parent
log = logging.getLogger('trendbot')


def load_config():
    return json.loads((HERE / 'config.json').read_text())


def make_exchange(cfg, live):
    import ccxt
    kw = {'enableRateLimit': True}
    if live:
        kw['apiKey'] = os.environ['TRENDBOT_API_KEY']
        kw['secret'] = os.environ['TRENDBOT_API_SECRET']
    ex = getattr(ccxt, cfg['exchange'])(kw)
    ex.load_markets()
    return ex


def fetch_closes(ex, symbols, days):
    """Daily closes for each symbol, only CLOSED candles (the running candle is dropped)."""
    today = pd.Timestamp.now(tz='UTC').normalize().tz_localize(None)
    cols = {}
    for s in symbols:
        if s not in ex.markets:
            log.warning('%s findes ikke på %s, springes over', s, ex.id)
            continue
        rows = ex.fetch_ohlcv(s, '1d', limit=days + 1)
        ser = pd.Series({pd.to_datetime(r[0], unit='ms'): r[4] for r in rows})
        cols[s] = ser[ser.index < today]
        time.sleep(ex.rateLimit / 1000)
    return clean(pd.DataFrame(cols))


def closes_from_files(cfg):
    """Offline mode for testing: read Twelve Data exports from ./data instead of the exchange."""
    cols = {}
    for s in cfg['symbols']:
        f = HERE / 'data' / f"{s.split('/')[0].lower()}-1d.json"
        if f.exists():
            rows = json.loads(f.read_text())[:-1]
            ser = pd.Series([r[4] for r in rows], index=pd.to_datetime([r[0] for r in rows]))
            cols[s] = ser[~ser.index.duplicated()]
    return clean(pd.DataFrame(cols))


def plan_orders(targets, held_w, equity, prices, min_notional):
    """Return (new_held_weights, orders). Orders are in quote currency; sells first so cash is free for buys."""
    new_w = apply_buffer(targets.values, held_w.values)
    orders = []
    for sym, tw, hw in zip(targets.index, new_w, held_w.values):
        notional = (tw - hw) * equity
        if abs(notional) >= min_notional:
            orders.append({'symbol': sym, 'side': 'buy' if notional > 0 else 'sell',
                           'quote': round(abs(notional), 2), 'amount': abs(notional) / prices[sym]})
    orders.sort(key=lambda o: o['side'] != 'sell')
    return pd.Series(new_w, index=targets.index), orders


# ---------- paper portfolio ----------
def paper_state(cfg):
    f = HERE / 'state_paper.json'
    if f.exists():
        return json.loads(f.read_text())
    return {'cash': cfg['paper_start_capital'], 'coins': {}, 'peak': cfg['paper_start_capital'], 'history': []}


def paper_execute(st, orders, prices, cost):
    for o in orders:
        if o['side'] == 'sell':
            amt = min(o['amount'], st['coins'].get(o['symbol'], 0))
            st['coins'][o['symbol']] = st['coins'].get(o['symbol'], 0) - amt
            st['cash'] += amt * prices[o['symbol']] * (1 - cost)
        else:
            q = min(o['quote'], st['cash'])
            st['cash'] -= q
            st['coins'][o['symbol']] = st['coins'].get(o['symbol'], 0) + q * (1 - cost) / prices[o['symbol']]


# ---------- live portfolio ----------
def live_balances(ex, cfg, symbols):
    bal = ex.fetch_balance()['total']
    coins = {s: float(bal.get(s.split('/')[0], 0) or 0) for s in symbols}
    return float(bal.get(cfg['quote'], 0) or 0), coins


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true', help='use real exchange balances (needs API keys)')
    ap.add_argument('--dry-run', action='store_true', help='with --live: show orders but do not send them')
    ap.add_argument('--offline', action='store_true', help='paper mode on ./data files instead of exchange data')
    a = ap.parse_args()
    cfg = load_config()
    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s',
                        handlers=[logging.FileHandler(HERE / 'trendbot.log'), logging.StreamHandler(sys.stdout)])

    if a.offline:
        ex, px = None, closes_from_files(cfg)
    else:
        ex = make_exchange(cfg, a.live)
        px = fetch_closes(ex, cfg['symbols'], HISTORY_DAYS + 30)
    px = px.dropna(axis=1, thresh=HISTORY_DAYS)
    if px.empty:
        log.error('Ingen data. Tjek symbols i config.json.')
        return 1
    prices = px.iloc[-1]
    targets = target_weights(px, target_vol=cfg.get('target_vol'), mode=cfg.get('strategy', 'blend')).iloc[-1]
    log.info('Sidste lukkede dag: %s', px.index[-1].date())

    if a.live:
        cash, coins = live_balances(ex, cfg, px.columns)
    else:
        st = paper_state(cfg)
        cash, coins = st['cash'], {s: st['coins'].get(s, 0) for s in px.columns}
    value = pd.Series({s: coins.get(s, 0) * prices[s] for s in px.columns})
    equity = cash + value.sum()
    held_w = value / equity if equity > 0 else value * 0

    # kill switch: stop buying if the account has fallen more than max_drawdown from its peak
    peak_file = HERE / ('peak_live.json' if a.live else 'peak_paper.json')
    peak = max(equity, json.loads(peak_file.read_text())['peak'] if peak_file.exists() else equity)
    peak_file.write_text(json.dumps({'peak': peak}))
    dd = 1 - equity / peak
    if dd > cfg['max_drawdown']:
        log.warning('Kill switch: konto %.1f %% under top. Ingen nye køb, kun salg.', dd * 100)
        targets = targets.clip(upper=held_w)

    new_w, orders = plan_orders(targets, held_w, equity, prices, cfg['min_order'])
    log.info('Egenkapital %.2f %s | investeret nu %.0f %% -> mål %.0f %%',
             equity, cfg['quote'], held_w.sum() * 100, new_w.sum() * 100)
    for s in px.columns:
        log.info('  %-10s pris %12.4f  holdt %5.1f %%  mål %5.1f %%', s, prices[s], held_w[s] * 100, targets[s] * 100)
    if not orders:
        log.info('Ingen handler i dag.')

    if a.live:
        res = execute(ex, orders, cfg.get('execution'), cfg['quote'], dry_run=a.dry_run)
        if res:
            filled = sum(r['filled'] for r in res if r['filled'])
            maker = sum(r['maker'] for r in res)
            log.info('Udført: %d ordrer, %.0f %% af mængden som maker (lavt gebyr)', len(res), 100 * maker / filled if filled else 0)
            with open(HERE / 'fills.csv', 'a') as f:
                for r in res:
                    f.write(f"{datetime.now(timezone.utc).isoformat()},{r['symbol']},{r['side']},{r['wanted']},{r['filled']},{r['avg_price']},{r['maker']},{r['market']}\n")
    else:
        for o in orders:
            log.info('PAPER %s %s ~%.2f %s', o['side'], o['symbol'], o['quote'], cfg['quote'])
        paper_execute(st, orders, prices, cfg['paper_cost'])
        st['history'].append({'date': str(px.index[-1].date()), 'equity': round(equity, 2),
                              'invested_pct': round(float(new_w.sum()) * 100, 1)})
        (HERE / 'state_paper.json').write_text(json.dumps(st, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
