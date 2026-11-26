"""Compare well-known crypto strategies found online / in research, same rules for all:
daily closes, decisions at close t applied to t->t+1, 0.15 % cost per unit traded, long only, no leverage.
Choice rule fixed in advance: highest Sharpe 2019-04-01..2021-12-31. Control: 2022-01-01 -> 2026-11-25."""
import json, sys, numpy as np, pandas as pd
sys.path.insert(0, '..')
from strategy import target_weights, clean
COINS = ['btc','eth','sol','xrp','ltc','ada','bnb','doge','link']
COST = 0.0015
def load():
    px = {}
    for c in COINS:
        rows = json.load(open(f'crypto/{c}-1d.json'))[:-1]
        s = pd.Series([r[4] for r in rows], index=pd.to_datetime([r[0] for r in rows])); px[c] = s[~s.index.duplicated()]
    return clean(pd.DataFrame(px))
px = load(); R = px.pct_change(fill_method=None).fillna(0)
ok = px.rolling(200).mean().notna()                       # tradable once 200 days of history exist
def rsi(p, n):
    d = p.diff(); up = d.clip(lower=0).ewm(alpha=1/n, adjust=False).mean(); dn = (-d.clip(upper=0)).ewm(alpha=1/n, adjust=False).mean()
    return 100 - 100/(1 + up/dn)
def ew(mask):                                              # equal weight over coins where mask is True, among tradable coins
    m = (mask & ok).astype(float); n = ok.sum(axis=1).replace(0, np.nan)
    return m.div(n, axis=0).fillna(0)
def invvol(mask):
    vol = R.rolling(60).std(); inv = (1/vol).where(ok)
    return (mask & ok).astype(float).mul(inv).div(inv.sum(axis=1), axis=0).fillna(0)
def state(entry, exit_):                                   # position held from entry until exit (path dependent, causal)
    out = pd.DataFrame(0.0, index=entry.index, columns=entry.columns)
    for c in entry.columns:
        h = 0.0; col = []
        for e, x in zip(entry[c].values, exit_[c].values):
            if h == 0 and e: h = 1.0
            elif h == 1 and x: h = 0.0
            col.append(h)
        out[c] = col
    return out.astype(bool)
def weekly(w):                                             # rebalance only on Mondays
    return w[w.index.dayofweek == 0].reindex(w.index).ffill().fillna(0)
S = {}
S['A Trendkurv (vores, 4 SMA, inv-vol)'] = target_weights(px)
btc_only = pd.DataFrame(0.0, index=px.index, columns=px.columns)
b = btc_only.copy(); b['btc'] = (px['btc'] > px['btc'].rolling(200).mean()).astype(float)
S['B BTC over 200-dages SMA'] = b
b2 = btc_only.copy(); vol = R['btc'].rolling(30).std()*np.sqrt(365); b2['btc'] = (0.5/vol).clip(upper=1).fillna(0)
S['C BTC vol-styret (Moreira-Muir), mål 50 %'] = b2
S['D Golden cross 50/200, lige vægt'] = ew(px.rolling(50).mean() > px.rolling(200).mean())
hi20, lo10 = px.rolling(20).max().shift(1), px.rolling(10).min().shift(1)
S['E Turtle/Donchian 20/10, inv-vol'] = invvol(state(px > hi20, px < lo10))
hi55, lo20 = px.rolling(55).max().shift(1), px.rolling(20).min().shift(1)
S['F Donchian 55/20, inv-vol'] = invvol(state(px > hi55, px < lo20))
S['G TSMOM 28-dages afkast > 0 (Liu-Tsyvinski)'] = invvol(px.pct_change(28, fill_method=None) > 0)
mom = px.pct_change(30, fill_method=None).where(ok)
top3 = mom.rank(axis=1, ascending=False) <= 3
S['H Krydssnit-momentum top 3 (Liu-Tsyvinski-Wu), ugentlig'] = weekly((top3 & ok).astype(float) / 3)
btcup = (px['btc'] > px['btc'].rolling(200).mean())
S['I Top 3 momentum + BTC-trendfilter'] = weekly(((top3 & ok).astype(float) / 3).mul(btcup, axis=0))
S['J Connors RSI(2) mean reversion'] = ew(state((rsi(px,2) < 10) & (px > px.rolling(200).mean()), px > px.rolling(5).mean()))
# K: Trendkurv + approximate US 3-month T-bill yield on the cash part (proxy for a low-risk cash yield)
TB = {2018:1.9,2019:2.1,2020:0.4,2021:0.05,2022:2.0,2023:5.1,2024:5.0,2025:4.2,2026:3.7}
def ret(w, cash_yield=False):
    w = w.fillna(0)
    r = (w.shift(1)*R).sum(axis=1) - w.diff().abs().sum(axis=1).fillna(0)*COST
    if cash_yield:
        y = pd.Series([TB[d.year]/100/365 for d in w.index], index=w.index)
        r = r + (1 - w.sum(axis=1).shift(1).fillna(1)).clip(lower=0)*y
    return r
def st(x):
    eq = (1+x).cumprod(); yrs = len(x)/365
    return dict(CAGR=round((eq.iloc[-1]**(1/yrs)-1)*100,1), sharpe=round(x.mean()/x.std()*np.sqrt(365),2) if x.std() else 0,
                maxDD=round((eq/eq.cummax()-1).min()*100,1), invested=None)
rows = []
for n, w in list(S.items()) + [('K Trendkurv + rente på kontanter', S['A Trendkurv (vores, 4 SMA, inv-vol)'])]:
    x = ret(w, cash_yield=n.startswith('K'))
    a, b_ = st(x['2019-04-01':'2021-12-31']), st(x['2022-01-01':])
    inv = round(w.fillna(0).sum(axis=1)['2022':].mean()*100)
    trades = round(w.fillna(0).diff().abs().sum(axis=1)['2022':].sum()/(len(x['2022':])/365),1)
    rows.append([n, a['CAGR'], a['sharpe'], a['maxDD'], b_['CAGR'], b_['sharpe'], b_['maxDD'], inv, trades])
hodl = ew(ok); x = ret(hodl); a, b_ = st(x['2019-04-01':'2021-12-31']), st(x['2022-01-01':])
rows.append(['REF køb-og-hold alle coins', a['CAGR'], a['sharpe'], a['maxDD'], b_['CAGR'], b_['sharpe'], b_['maxDD'], 100, 0])
x = R['btc']; a, b_ = st(x['2019-04-01':'2021-12-31']), st(x['2022-01-01':])
rows.append(['REF BTC køb-og-hold', a['CAGR'], a['sharpe'], a['maxDD'], b_['CAGR'], b_['sharpe'], b_['maxDD'], 100, 0])
df = pd.DataFrame(rows, columns=['Strategi','IS CAGR','IS Sharpe','IS maxDD','OOS CAGR','OOS Sharpe','OOS maxDD','OOS investeret %','omsætning/år'])
pd.set_option('display.width', 250); print(df.to_string(index=False))
pick = df[~df.Strategi.str.startswith('REF')].sort_values('IS Sharpe', ascending=False).iloc[0]
print('\nValgt efter reglen (højeste Sharpe 2019-21):', pick.Strategi)
df.to_csv('strategies_compare.csv', index=False)
# --- added after seeing the table above (so its control result is NOT a clean test) ---
ens = (S['A Trendkurv (vores, 4 SMA, inv-vol)'] + S['E Turtle/Donchian 20/10, inv-vol'] + S['G TSMOM 28-dages afkast > 0 (Liu-Tsyvinski)']) / 3
for name, cy in [('Blanding A+E+G', False), ('Blanding A+E+G + rente', True), ('G + rente', None)]:
    w = S['G TSMOM 28-dages afkast > 0 (Liu-Tsyvinski)'] if cy is None else ens
    x = ret(w, cash_yield=(cy is None) or cy); a, b_ = st(x['2019-04-01':'2021-12-31']), st(x['2022-01-01':])
    print(f"{name:28s} IS CAGR {a['CAGR']:6.1f} Sharpe {a['sharpe']:.2f} DD {a['maxDD']:6.1f} | OOS CAGR {b_['CAGR']:5.1f} Sharpe {b_['sharpe']:.2f} DD {b_['maxDD']:6.1f}")
    if name == 'Blanding A+E+G + rente':
        print('  pr. år:', (x.groupby(x.index.year).apply(lambda d: (1+d).prod()-1)*100).round(1).to_dict())
# how significant are the control-period Sharpes? t ~ Sharpe * sqrt(years)
yrs = len(R['2022':])/365; print(f'Kontrolperiode {yrs:.1f} år: Sharpe 0,43 -> t = {0.43*yrs**0.5:.2f}; Sharpe 0,62 -> t = {0.62*yrs**0.5:.2f} (signifikant kræver ca. 2)')
