"""WhatIfWire: turn a finished 16:9 episode into a 9:16 YouTube Short (1080x1920).

python <skill>/scripts/vertical.py <in.mp4> <out.mp4> [--crop 1920] [--title "WHAT IF YOU COULD|REWIND 10 SECONDS?"]

The episode sits in the middle; behind it, the same video zoomed to fill the frame, blurred and darkened, so the
phone screen has no black bars. --crop is how many source pixels of width to keep (centred): 1920 keeps the whole
picture (small on a phone), 1280 crops the sides for a bigger picture (titles that span the frame get cut).
--title writes a two-line title above the picture for the whole video (optional). Audio is copied unchanged.
"""
import argparse, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--crop', type=int, default=1920)
ap.add_argument('--title', default='')
a = ap.parse_args()

cw = max(960, min(1920, a.crop))
fh = round(1080 * 1080 / cw / 2) * 2          # foreground height after scaling the crop to 1080 wide
y = (1920 - fh) // 2
fg = f'[0:v]split[s1][s2];[s1]crop={cw}:1080:(iw-{cw})/2:0,scale=1080:{fh}[fg]'
bg = '[s2]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.18[bg]'
chain = f'{fg};{bg};[bg][fg]overlay=0:{y}'
if a.title:
    font = 'public/fonts/BricolageGrotesque-var.woff2'  # run from the studio folder, like the other scripts
    lines = a.title.split('|')
    for i, line in enumerate(lines):
        t = line.replace("'", "’").replace(':', r'\:')
        ty = max(60, y - 70 - (len(lines) - i) * 120)
        chain += f",drawtext=fontfile={font}:text='{t}':fontsize=96:fontcolor=white:borderw=8:bordercolor=0x2a1d3a:x=(w-text_w)/2:y={ty}"
chain += '[v]'
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', a.src, '-filter_complex', chain, '-map', '[v]', '-map', '0:a?',
                       '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                       '-movflags', '+faststart', a.dst])
print('wrote', a.dst)
