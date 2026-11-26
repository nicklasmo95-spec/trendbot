"""Replay bot.py's paper logic day by day and check it matches backtest.py (same strategy, same costs)."""
import json, sys, logging
import pandas as pd, numpy as np
import bot, backtest
from strategy import target_weights, HISTORY_DAYS
logging.disable(logging.CRITICAL)
cfg = bot.load_config()
full = bot.closes_from_files(cfg).dropna(axis=1, thresh=HISTORY_DAYS)
days = full.loc['2024-01-01':'2024-12-31'].index
st = {'cash': 10000.0, 'coins': {}, 'peak': 10000.0, 'history': []}
eq = []
ntrades = 0
for d in days:
    px = full.loc[:d]
    prices = px.iloc[-1]
    val = pd.Series({s: st['coins'].get(s, 0) * prices[s] for s in px.columns})
    equity = st['cash'] + val.sum(); eq.append(equity)
    held = val / equity
    _, orders = bot.plan_orders(target_weights(px).iloc[-1], held, equity, prices, cfg['min_order'])
    ntrades += len(orders)
    bot.paper_execute(st, orders, prices, cfg['paper_cost'])
bot_ret = eq[-1] / eq[0] - 1
r, _, _ = backtest.simulate(full, cfg['paper_cost'])
bt_ret = (1 + r.loc[days[1]:days[-1]]).prod() - 1
print(f'Bot replay 2024: {bot_ret*100:.1f} %  | backtest 2024: {bt_ret*100:.1f} %  | handler: {ntrades}')
assert abs(bot_ret - bt_ret) < 0.01, 'bot and backtest disagree'
print('OK: bot og backtest stemmer overens')
