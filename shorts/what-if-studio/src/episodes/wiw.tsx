import React from 'react';
import { Hero, Pose, basePose, clamp, faceAt, LOOKS, HEAD, backOut, FONT, UI, Timeline } from '../engine';

// WhatIfWire's shared pieces for vertical episodes: the close-up framing and the screen-space layer (the power chip
// through the demos, the title card over the title shot). Shots draw in the 1920 x 1080 world; the vertical frame shows
// 607.5 x 1080 of it round the camera's centre, so keep the action within about +-280 units of x 960 at zoom 1.

export const PIP = LOOKS.pipHood;

/** His face fills the frame over a soft set; `children` sit in front. */
export const CloseUp: React.FC<{
  t: number; Set: React.ReactNode; expr: [number, string][]; rim?: string; yaw?: number; look?: number; children?: React.ReactNode;
  dark?: number; glint?: number; glintColor?: string; sc?: number; blink?: number;
}> = ({ t, Set, expr, rim = 'rimR', yaw = 0.15, look = 0.1, children, dark = 0.22, glint = 0, glintColor, sc: sc0 = 3.4, blink }) => {
  const sc = sc0 * (1 + 0.04 * clamp(t / 24));
  const head = { x: 960, y: 560 };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw, look, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, ...faceAt(t, expr as never) };
  const p = { ...pose, glint, ...(glintColor ? { glintColor } : {}), ...(blink !== undefined ? { blink } : {}) } as Pose;
  return (
    <g>
      <g filter="url(#blur16)">{Set}</g>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#07040C" opacity={dark} />
      <Hero look={PIP} pose={p} shadow={0} rimId={rim} />
      {children}
    </g>
  );
};

/** The screen layer: a chip (label + live value) while any of `chipShots` runs, and the title over `titleShot`. */
export const makeScreen = (tl: Timeline, o: { chip: [string, string]; chipShots: string[]; titleShot: string; lines: [string, string, string]; pulse?: number }) => {
  const shotAt = (f: number) => tl.segments.find((s) => f >= s.a && f < s.b)?.shot;
  const t0 = tl.segments.find((s) => s.shot === o.titleShot)?.a ?? 0;
  const Screen: React.FC<{ f: number }> = ({ f }) => {
    const shot = shotAt(f) ?? '';
    const tt = f - t0;
    const pop = (d: number) => backOut(clamp((tt - d) / 9));
    const blink = Math.floor(f / 6) % 2 ? 1 : 0.55;
    const w = 150 + (o.chip[0].length + o.chip[1].length + 1) * 29;
    const pulse = tt > 20 && tt < 32 ? 1 + 0.12 * Math.sin(((tt - 20) / 12) * Math.PI) : 1;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {o.chipShots.includes(shot) ? (
          <g transform="translate(540 250)">
            <rect x={-w / 2} y={-50} width={w} height={100} rx={50} fill={UI.pill} opacity={0.6} />
            <circle cx={-w / 2 + 45} cy={0} r={14} fill={UI.bad} opacity={blink} />
            <text x={25} y={17} textAnchor="middle" fontFamily={FONT.ui} fontSize={48} fill={UI.text} letterSpacing={6}>
              {o.chip[0]} <tspan fill={UI.live}>{o.chip[1]}</tspan>
            </text>
          </g>
        ) : null}
        {shot === o.titleShot ? (
          <g fontFamily={FONT.title} textAnchor="middle" stroke="#1A1230" paintOrder="stroke" strokeLinejoin="round">
            <g transform={`translate(540 300) scale(${pop(2)})`}>
              <text fontWeight={600} fontSize={70} letterSpacing={4} fill="#F6EFE3" strokeWidth={10}>{o.lines[0]}</text>
            </g>
            <g transform={`translate(540 440) scale(${pop(5)})`}>
              <text fontWeight={800} fontSize={124} fill="#FF8A3D" strokeWidth={16}>{o.lines[1]}</text>
            </g>
            <g transform={`translate(540 600) scale(${pop(8) * pulse})`}>
              <text fontWeight={800} fontSize={150} fill="#FFE27A" strokeWidth={16}>{o.lines[2]}</text>
            </g>
          </g>
        ) : null}
      </svg>
    );
  };
  return Screen;
};
