// Port of website/src/components/field-art.tsx for video: same drawings, but every
// motion is frame-driven and smooth (eased draw-on, spring pops, continuous gear spin)
// instead of the site's stop-motion steps + boiling filter.
import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

const ink = '#141413';
const FPS = 30;
const DRAW = Easing.bezier(0.45, 0, 0.25, 1);

type Ctx = { t: number; fps: number };
const Ctx = React.createContext<Ctx>({ t: 0, fps: 30 });

const Stroke: React.FC<{ d: string; color?: string; width?: number; delay?: number }> = ({ d, color = ink, width = 3.6, delay = 0 }) => {
  const { t } = React.useContext(Ctx);
  const s = delay * FPS;
  const p = interpolate(t, [s, s + 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: DRAW });
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={1}
      strokeDashoffset={1 - p}
      opacity={p > 0.001 ? 1 : 0}
    />
  );
};

const Fill: React.FC<{ d: string; color: string; delay?: number; dx?: number; dy?: number; ox: number; oy: number }> = ({
  d,
  color,
  delay = 0.9,
  dx = 5,
  dy = 4,
  ox,
  oy,
}) => {
  const { t, fps } = React.useContext(Ctx);
  const k = spring({ frame: t - delay * FPS, fps, config: { damping: 13, stiffness: 140, mass: 0.8 } });
  const op = interpolate(t, [delay * FPS, delay * FPS + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sc = 0.86 + 0.14 * k;
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <g transform={`translate(${ox} ${oy}) scale(${sc}) translate(${-ox} ${-oy})`} opacity={op}>
        <path d={d} fill={color} />
      </g>
    </g>
  );
};

function gear(cx: number, cy: number, r: number, teeth: number) {
  const out = r + r * 0.3;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / teeth / 2;
    const p = (rad: number, a: number) => `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
    d += `${i === 0 ? 'M' : 'L'}${p(r, a0)} L${p(out, a0 + 0.08)} L${p(out, a1 - 0.08)} L${p(r, a1)} `;
    d += `A${r} ${r} 0 0 1 ${p(r, a0 + (Math.PI * 2) / teeth)} `;
  }
  return d + 'Z';
}
const circle = (cx: number, cy: number, r: number) => `M${cx + r} ${cy}a${r} ${r} 0 1 1-${r * 2} 0 ${r} ${r} 0 0 1 ${r * 2} 0Z`;

export type FieldKey = 'medicine' | 'business' | 'engineering' | 'computer-science';

const Medicine: React.FC = () => {
  const a = '#d4483e', s = '#f4a698';
  const heart = 'M100 130C64 104 42 84 42 62c0-16 12-28 27-28 14 0 24 9 31 21 7-12 17-21 31-21 15 0 27 12 27 28 0 22-22 42-58 68Z';
  const { t } = React.useContext(Ctx);
  // gentle heartbeat once everything is drawn
  const beatT = (t - 70) % 45;
  const beat = t > 70 ? 1 + 0.06 * Math.exp(-beatT / 6) * Math.sin((beatT / 45) * Math.PI * 2 * 2) : 1;
  return (
    <>
      <g transform={`translate(100 84) scale(${beat}) translate(-100 -84)`}>
        <Fill d={heart} color={s} ox={100} oy={84} />
        <Stroke d={heart} />
      </g>
      <Stroke d="M14 86h48l9-22 13 44 11-32 8 10h83" color={a} width={4} delay={0.7} />
      <Stroke d="M170 16v20M160 26h20" color={a} width={4} delay={1.3} />
      <Stroke d="M30 30l7 7M24 48h9M40 18l2 9" width={3} delay={1.55} />
    </>
  );
};

const BARS: [number, number][] = [
  [46, 108],
  [76, 92],
  [106, 76],
  [136, 56],
];
const Business: React.FC = () => {
  const a = '#d9771a', s = '#f7c47c';
  return (
    <>
      {BARS.map(([x, y], i) => (
        <Fill key={`f${x}`} d={`M${x} ${y}h20v${134 - y}h-20Z`} color={s} delay={0.75 + i * 0.12} dx={4} dy={0} ox={x + 10} oy={134} />
      ))}
      <Stroke d="M26 18v116h156" />
      {BARS.map(([x, y], i) => (
        <Stroke key={x} d={`M${x} 134V${y}h20v${134 - y}`} width={3.2} delay={0.3 + i * 0.12} />
      ))}
      <Stroke d="M40 84l32-22 28 8 54-46" color={a} width={4} delay={1.15} />
      <Stroke d="M138 22h18v18" color={a} width={4} delay={1.5} />
      <Stroke d="M62 30c5 0 8 2.5 8 6.5s-3 6.5-8 6.5-8 2.5-8 6.5 3 6.5 8 6.5M62 25v36" width={3} delay={1.7} />
    </>
  );
};

const Engineering: React.FC = () => {
  const a = '#2f6fd8', s = '#a9c6f5';
  const { t } = React.useContext(Ctx);
  const spin = Math.max(0, t - 20);
  return (
    <>
      <g transform={`rotate(${spin * 0.9} 76 76)`}>
        <Fill d={gear(76, 76, 30, 10)} color={s} dx={0} dy={0} ox={76} oy={76} />
        <Stroke d={gear(76, 76, 30, 10)} />
        <Stroke d={circle(76, 76, 10)} color={a} width={4} delay={0.45} />
      </g>
      <g transform={`rotate(${-spin * 1.6} 136 46)`}>
        <Fill d={gear(136, 46, 18, 8)} color={s} delay={1} dx={0} dy={0} ox={136} oy={46} />
        <Stroke d={gear(136, 46, 18, 8)} delay={0.3} />
        <Stroke d={circle(136, 46, 6)} color={a} width={4} delay={0.6} />
      </g>
      <Stroke d="M24 140h154" delay={0.8} />
      <Stroke d="M38 140v-8M56 140v-5M74 140v-8M92 140v-5M110 140v-8M128 140v-5M146 140v-8M164 140v-5" color={a} width={3} delay={1} />
      <Stroke d="M150 96l22 22M172 96l-22 22" width={3} delay={1.4} />
    </>
  );
};

const Computer: React.FC = () => {
  const a = '#23885c', s = '#9fd9bb';
  const { t } = React.useContext(Ctx);
  const blink = t > 45 ? 0.5 + 0.5 * Math.cos(((t - 45) / 30) * Math.PI * 2) : 0;
  return (
    <>
      <Fill d="M36 24h128a10 10 0 0 1 10 10v10H26V34a10 10 0 0 1 10-10Z" color={s} delay={0.6} dx={0} dy={0} ox={100} oy={34} />
      <Stroke d="M36 24h128a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10H36a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10Z" />
      <Stroke d="M26 44h148" delay={0.3} />
      <Stroke d="M40 34h.1M51 34h.1M62 34h.1" width={5.5} delay={0.45} />
      <Stroke d="M72 66 52 86l20 20" color={a} width={4.5} delay={0.75} />
      <Stroke d="M128 66l20 20-20 20" color={a} width={4.5} delay={0.9} />
      <Stroke d="M109 60 91 112" width={4} delay={1.05} />
      <Stroke d="M64 146h72" delay={1.3} />
      <rect x="150" y="110" width="9" height="4" rx="2" fill={a} opacity={blink} />
    </>
  );
};

const ART: Record<FieldKey, React.FC> = {
  medicine: Medicine,
  business: Business,
  engineering: Engineering,
  'computer-science': Computer,
};

/** Animated field drawing. `start` = frame (in the current Sequence) the drawing begins. */
export const FieldArt: React.FC<{ field: FieldKey; start: number; style?: React.CSSProperties }> = ({ field, start, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const A = ART[field];
  return (
    <svg viewBox="0 0 200 160" style={{ overflow: 'visible', ...style }}>
      <Ctx.Provider value={{ t: frame - start, fps }}>
        <A />
      </Ctx.Provider>
    </svg>
  );
};

export const fieldKeyFromHref = (href: string): FieldKey => href.split('/').pop() as FieldKey;
