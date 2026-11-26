"""Crypto vs forex trend research. Calendar-day index (forex flat on weekends). No look-ahead:
all signals / vols / scalers at day t use data <= t and are applied to the return t -> t+1.
Selection rule (fixed before looking): highest in-sample Sharpe (<= 2021-12-31). OOS = 2022-01-01 ->."""
import json, sys, numpy as np, pandas as pd
CRYPTO = ['btc','eth','sol','xrp','ltc','ada','bnb','doge','link']
FX = ['eurusd','gbpusd','usdjpy','audusd','usdcad','usdchf','nzdusd','eurjpy','gbpjpy']
IS_END, OOS_START = '2021-12-31', '2022-01-01'
def load(names, d):
    px = {}
    for c in names:
        try: rows = json.load(open(f'{d}/{c}-1d.json'))[:-1]
        except FileNotFoundError: continue
        s = pd.Series([r[4] for r in rows], index=pd.to_datetime([r[0] for r in rows]).normalize())
        px[c] = s[~s.index.duplicated()]
    df = pd.DataFrame(px).sort_index()
    r = df.pct_change(fill_method=None)
    spike = (r.abs() > 0.05) & (r.shift(-1).abs() > 0.05) & (np.sign(r) != np.sign(r.shift(-1))) if d == 'fx' else r*0 > 1
    df = df.mask(spike)
    return df.reindex(pd.date_range(df.index[0], df.index[-1], freq='D')).ffill(limit=4)
def signal(px, looks, longshort):
    s = sum(np.sign(px - px.rolling(n).mean()) if longshort else (px > px.rolling(n).mean()).astype(float) for n in looks) / len(looks)
    return s.where(px.rolling(max(looks)).mean().notna())
def build(px, looks=(20,50,100,200), longshort=False, target=None, maxlev=1.0, volwin=30, buffer=0.02):
    r = px.pct_change(fill_method=None)
    s = signal(px, looks, longshort)
    vol = r.rolling(volwin*2).std() * np.sqrt(365)
    inv = (1/vol).where(s.notna())
    w = (s*inv).div(inv.sum(axis=1), axis=0).fillna(0)          # gross <= 1, inverse-vol
    if target:                                                  # portfolio vol targeting (past 60d of the raw book)
        raw = (w.shift(1)*r.fillna(0)).sum(axis=1)
        pv = raw.rolling(60).std()*np.sqrt(365)
        w = w.mul((target/pv).clip(upper=maxlev).fillna(0), axis=0)
    held = np.zeros(w.shape[1]); out = np.zeros(w.shape)
    for i,row in enumerate(w.values):
        held = np.where(np.abs(row-held) > buffer, row, held); out[i] = held
    return pd.DataFrame(out, index=w.index, columns=w.columns), r.fillna(0)
def returns(w, r, cost, carry=0.0):
    gross = (w.shift(1)*r).sum(axis=1)
    turn = w.diff().abs().sum(axis=1).fillna(0)
    return gross - turn*cost - w.abs().sum(axis=1).shift(1).fillna(0)*carry/365
def st(x):
    x = x[x.ne(0).idxmax():] if x.ne(0).any() else x
    eq=(1+x).cumprod(); yrs=len(x)/365
    sh = x.mean()/x.std()*np.sqrt(365) if x.std()>0 else 0
    return dict(CAGR=round((eq.iloc[-1]**(1/yrs)-1)*100,1), vol=round(x.std()*np.sqrt(365)*100,1), sharpe=round(sh,2),
                maxDD=round((eq/eq.cummax()-1).min()*100,1), at20vol=round(x.mean()*365/(x.std()*np.sqrt(365))*20,1) if x.std()>0 else 0)
cp, fp = load(CRYPTO,'crypto'), load(FX,'fx')
CC, FC, FCARRY = 0.0015, 0.0003, 0.005      # crypto fee+slip, fx spread+slip, fx financing markup per year on gross
V = {}
V['K1 krypto long-only (nuværende Trendkurv)'] = returns(*build(cp), CC)
V['K2 krypto long-only + vol-target 40 %'] = returns(*build(cp, target=0.40, maxlev=1.0), CC)
V['K3 krypto long/short (perps)'] = returns(*build(cp, longshort=True), CC+0.0005)
V['K4 krypto long-only hurtig (10,20,50,100)'] = returns(*build(cp, looks=(10,20,50,100)), CC)
V['F1 forex long/short, vol 10 %, maks 5x'] = returns(*build(fp, longshort=True, target=0.10, maxlev=5), FC, FCARRY)
V['F1b forex long/short, vol 10 %, buffer 10 %'] = returns(*build(fp, longshort=True, target=0.10, maxlev=5, buffer=0.10), FC, FCARRY)
V['F2 forex langsom (50,100,200), vol 10 %'] = returns(*build(fp, looks=(50,100,200), longshort=True, target=0.10, maxlev=5, buffer=0.10), FC, FCARRY)
V['F3 forex hurtig (10,20,50,100), vol 10 %'] = returns(*build(fp, looks=(10,20,50,100), longshort=True, target=0.10, maxlev=5, buffer=0.10), FC, FCARRY)
if 'xauusd' in pd.Index(fp.columns) or True:
    try:
        g = load(['xauusd'],'fx')
        if not g.empty:
            fg = pd.concat([fp, g], axis=1)
            V['F4 forex + guld, vol 10 %'] = returns(*build(fg, longshort=True, target=0.10, maxlev=5, buffer=0.10), FC, FCARRY)
            V['G1 kun guld long/short, vol 10 %'] = returns(*build(g, longshort=True, target=0.10, maxlev=3, buffer=0.10), FC, FCARRY)
    except Exception as e: print('gold skip', e)
# combined: equal risk crypto K-best-shape + forex, each scaled to 20 % vol on past data, 50/50
def scale(x, tgt=0.2):
    v = x.rolling(90).std()*np.sqrt(365); return x*(tgt/v).shift(1).clip(upper=3).fillna(0)
idx = cp.index.union(fp.index)
k = V['K2 krypto long-only + vol-target 40 %'].reindex(idx).fillna(0); f = V['F1 forex long/short, vol 10 %, maks 5x'].reindex(idx).fillna(0)
V['M1 kombi 50/50 risiko: K2 + F1'] = 0.5*scale(k)+0.5*scale(f)
res = {}
for name, x in V.items():
    res[name] = {'IS': st(x[:IS_END]), 'OOS': st(x[OOS_START:])}
# HODL refs
ew = cp.pct_change(fill_method=None).fillna(0).mul(cp.rolling(200).mean().notna().astype(float).pipe(lambda a: a.div(a.sum(axis=1),axis=0)).shift(1).fillna(0)).sum(axis=1)
res['REF krypto kurv køb-og-hold'] = {'IS': st(ew['2019-04-01':IS_END]), 'OOS': st(ew[OOS_START:])}
for name, v in res.items(): print(f"{name:45s} IS {v['IS']}\n{'':45s} OOS {v['OOS']}")
best = max((n for n in res if not n.startswith('REF')), key=lambda n: res[n]['IS']['sharpe'])
print('\nVALGT på in-sample Sharpe:', best, res[best])
fy = V['F1 forex long/short, vol 10 %, maks 5x']; print('F1 år:', (fy.groupby(fy.index.year).apply(lambda d:(1+d).prod()-1)*100).round(1).to_dict())
json.dump({n:{'IS':v['IS'],'OOS':v['OOS']} for n,v in res.items()}, open('research.json','w'), ensure_ascii=False, indent=1)
