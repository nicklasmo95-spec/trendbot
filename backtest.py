"""Backtest Trendkurv on the daily data in ./data (Twelve Data exports).

Run:  python backtest.py                     (blend of 3 trend strategies, prints stats, writes equity.csv)
      python backtest.py --cash-yield --cost 0.004 --mode trendkurv

Weights decided on the close of day t are applied to the return from t to t+1 (no look-ahead).
"""
import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd

from strategy import target_weights, apply_buffer, clean, LOOKBACKS, BUFFER, TARGET_VOL, MODE

COINS = ['btc', 'eth', 'sol', 'xrp', 'ltc', 'ada', 'bnb', 'doge', 'link']
START = '2019-04-01'
HERE = Path(__file__).parent


def load(coins, d=HERE / 'data') -> pd.DataFrame:
    px = {}
    for c in coins:
        rows = json.loads((Path(d) / f'{c}-1d.json').read_text())[:-1]   # drop the unfinished last candle
        s = pd.Series([r[4] for r in rows], index=pd.to_datetime([r[0] for r in rows]))
        px[c] = s[~s.index.duplicated()]
    return clean(pd.DataFrame(px))


# approximate US 3-month T-bill yield per year (%), used as a proxy for interest on the cash part
TBILL = {2018: 1.9, 2019: 2.1, 2020: 0.4, 2021: 0.05, 2022: 2.0, 2023: 5.1, 2024: 5.0, 2025: 4.2, 2026: 3.7}


def simulate(px, cost=0.0015, buffer=BUFFER, cash_yield=False, target_vol=TARGET_VOL, mode=MODE):
    """Day-by-day simulation that does exactly what bot.py does: weights drift with prices,
    and after each close the bot trades a coin only if its target differs more than `buffer`
    from the drifted weight. Returns (daily net returns, held weights after trading, turnover)."""
    target = target_weights(px, target_vol, mode)
    r = px.pct_change(fill_method=None).fillna(0).values
    tv = target.values
    y = np.array([TBILL.get(d.year, 0) / 100 / 365 if cash_yield else 0.0 for d in px.index])
    held = np.zeros(px.shape[1])
    rets, hw, turns = np.zeros(len(px)), np.zeros(px.shape), np.zeros(len(px))
    for i in range(len(px)):
        ret = held @ r[i] + max(0.0, 1 - held.sum()) * y[i]
        held = held * (1 + r[i]) / (1 + ret)                     # drift to end-of-day weights
        new = apply_buffer(tv[i], held, buffer)
        turns[i] = np.abs(new - held).sum()
        rets[i] = ret - turns[i] * cost
        held = new
        hw[i] = held
    idx = px.index
    return pd.Series(rets, idx), pd.DataFrame(hw, idx, px.columns), pd.Series(turns, idx)


def stats(ret, name):
    eq = (1 + ret).cumprod()
    yrs = len(ret) / 365
    return dict(name=name,
                CAGR_pct=round((eq.iloc[-1] ** (1 / yrs) - 1) * 100, 1),
                vol_pct=round(ret.std() * np.sqrt(365) * 100, 1),
                sharpe=round(ret.mean() / ret.std() * np.sqrt(365), 2),
                maxDD_pct=round((eq / eq.cummax() - 1).min() * 100, 1))


def basket(px):
    avail = px.rolling(max(LOOKBACKS)).mean().notna()
    ew = avail.astype(float).div(avail.sum(axis=1), axis=0).fillna(0)
    return (ew.shift(1) * px.pct_change(fill_method=None).fillna(0)).sum(axis=1)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--cost', type=float, default=0.0015, help='fee + slippage per unit traded (0.0015 = 0.15 %%)')
    ap.add_argument('--mode', default=MODE, choices=['blend', 'trendkurv'])
    ap.add_argument('--cash-yield', action='store_true', help='add approx. T-bill interest on the cash part')
    a = ap.parse_args()
    px = load(COINS)
    strat, w, turn = simulate(px, a.cost, cash_yield=a.cash_yield, mode=a.mode)
    print(f'Strategi: {a.mode}' + (' + rente på kontanter' if a.cash_yield else ''))
    strat, b, btc = strat[START:], basket(px)[START:], px['btc'].pct_change(fill_method=None)[START:].fillna(0)
    for s in (stats(strat, 'Trendkurv'), stats(b, 'Køb-og-hold kurv'), stats(btc, 'BTC køb-og-hold')):
        print(s)
    print('Udviklet på data til og med 2021. Ikke set af udvikleren før valget, 2022 ->:')
    for s in (stats(strat['2022':], 'Trendkurv 2022->'), stats(b['2022':], 'Kurv 2022->'), stats(btc['2022':], 'BTC 2022->')):
        print(s)
    yearly = pd.DataFrame({'Trendkurv': strat, 'Kurv': b, 'BTC': btc})
    print((yearly.groupby(yearly.index.year).apply(lambda d: (1 + d).prod() - 1) * 100).round(1))
    print('Gns. investeret:', round(w[START:].sum(axis=1).mean() * 100, 1), '%')
    pd.DataFrame({'trend': (1 + strat).cumprod(), 'kurv': (1 + b).cumprod(), 'btc': (1 + btc).cumprod(),
                  'investeret': w[START:].sum(axis=1)}).to_csv(HERE / 'equity.csv')
