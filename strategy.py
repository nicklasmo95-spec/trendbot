"""Trendkurv strategy: the single source of truth shared by backtest.py and bot.py.

Default mode "blend" = equal mix of three trend-following strategies (long only, no leverage):
  A. Trendkurv     - share of 20/50/100/200-day moving averages the close is above (0..1)
  E. Turtle 20/10  - buy when the close breaks the 20-day high, sell when it breaks the 10-day low
  G. Momentum 28d  - hold the coin while its 28-day return is positive (Liu & Tsyvinski)
Each sub-strategy sizes coins by inverse volatility (60 days) and is at most 100 % invested,
so the blend is at most 100 % invested. Mode "trendkurv" runs A alone.

Optional portfolio volatility target (config "target_vol", e.g. 0.40) scales exposure down after
volatile periods. Off by default.

Only trade a coin when its target drifts more than BUFFER from what we hold (saves fees).

No look-ahead: everything at day t uses closed daily candles up to and including t,
and the resulting weights are traded after that close.
"""
import numpy as np
import pandas as pd

LOOKBACKS = (20, 50, 100, 200)
VOL_WINDOW = 60          # days for per-coin volatility
PORT_VOL_WINDOW = 60     # days for portfolio volatility
TARGET_VOL = None        # e.g. 0.40 = 40 %/yr portfolio volatility target; None = off (default)
BUFFER = 0.02
MODE = 'blend'           # 'blend' (A+E+G) or 'trendkurv' (A only)
HISTORY_DAYS = max(LOOKBACKS) + VOL_WINDOW + PORT_VOL_WINDOW + 10


def clean(px: pd.DataFrame, max_gap=3) -> pd.DataFrame:
    """Put prices on a calendar-day index. Short gaps (<= max_gap days) are forward-filled;
    longer gaps stay empty so a jump across missing data is never booked as a return."""
    px = px.sort_index()
    return px.reindex(pd.date_range(px.index[0], px.index[-1], freq='D')).ffill(limit=max_gap)


def _tradable(px):
    return px.rolling(max(LOOKBACKS)).mean().notna()                # needs full history before trading


def _inv_vol(score: pd.DataFrame, px: pd.DataFrame) -> pd.DataFrame:
    """score in [0, 1] per coin -> weights: score x inverse volatility, normalised over tradable coins."""
    ok = _tradable(px)
    inv = (1 / px.pct_change(fill_method=None).rolling(VOL_WINDOW).std()).where(ok)
    return score.where(ok, 0).mul(inv).div(inv.sum(axis=1), axis=0).fillna(0)


def trendkurv(px):
    return _inv_vol(sum((px > px.rolling(n).mean()).astype(float) for n in LOOKBACKS) / len(LOOKBACKS), px)


def turtle(px, entry=20, exit_=10):
    hi, lo = px.rolling(entry).max().shift(1), px.rolling(exit_).min().shift(1)
    buy, sell = (px > hi).values, (px < lo).values
    held = np.zeros(px.shape)
    h = np.zeros(px.shape[1])
    for i in range(len(px)):                                         # causal: state only depends on the past
        h = np.where((h == 0) & buy[i], 1.0, np.where((h == 1) & sell[i], 0.0, h))
        held[i] = h
    return _inv_vol(pd.DataFrame(held, index=px.index, columns=px.columns), px)


def momentum(px, days=28):
    return _inv_vol((px.pct_change(days, fill_method=None) > 0).astype(float), px)


def target_weights(px: pd.DataFrame, target_vol=TARGET_VOL, mode=MODE) -> pd.DataFrame:
    """px: cleaned daily closes, one column per coin. Returns target weights per day (rows sum <= 1)."""
    w = trendkurv(px) if mode == 'trendkurv' else (trendkurv(px) + turtle(px) + momentum(px)) / 3
    if target_vol:
        r = px.pct_change(fill_method=None).fillna(0)
        pvol = (w.shift(1) * r).sum(axis=1).rolling(PORT_VOL_WINDOW).std() * np.sqrt(365)
        w = w.mul((target_vol / pvol).clip(upper=1.0).fillna(0), axis=0)
    return w


def apply_buffer(target: np.ndarray, held: np.ndarray, buffer=BUFFER) -> np.ndarray:
    """Keep the held weight unless the target has moved more than `buffer` away from it."""
    return np.where(np.abs(target - held) > buffer, target, held)
