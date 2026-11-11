import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { C, DISPLAY, EASE_OUT } from './theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Blur-slide word entrance (blur-slide card): y .38em→0, blur 18→0, opacity, ~4f stagger. */
export const BlurWords: React.FC<{ text: string; delay?: number; stagger?: number; style?: React.CSSProperties }> = ({
  text,
  delay = 0,
  stagger = 4,
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.28em', ...style }}>
      {text.split(' ').map((w, i) => {
        const t = interpolate(frame, [delay + i * stagger, delay + i * stagger + 16], [0, 1], { ...clamp, easing: EASE_OUT });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: t,
              transform: `translateY(${(1 - t) * 0.38}em)`,
              filter: `blur(${(1 - t) * 18}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </span>
  );
};

/** Lower-third caption: white glass pill with brand dot; enters with blur-slide, leaves fast. */
export const Caption: React.FC<{ text: string; start: number; end: number; dark?: boolean; top?: boolean }> = ({ text, start, end, dark, top }) => {
  const frame = useCurrentFrame();
  if (frame < start - 1 || frame > end + 1) return null;
  const pill = interpolate(frame, [start, start + 14], [0, 1], { ...clamp, easing: EASE_OUT });
  const out = interpolate(frame, [end - 8, end], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ justifyContent: top ? 'flex-start' : 'flex-end', alignItems: 'center', paddingBottom: 92, paddingTop: 70, pointerEvents: 'none' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '22px 40px 22px 30px',
          borderRadius: 999,
          background: dark ? 'rgba(11,22,48,0.78)' : 'rgba(255,255,255,0.92)',
          boxShadow: '0 1px 2px rgba(11,22,48,0.08), 0 24px 60px -18px rgba(11,22,48,0.45)',
          border: dark ? '1px solid rgba(255,255,255,0.12)' : `1px solid ${C.line}`,
          backdropFilter: 'blur(14px)',
          opacity: pill * (1 - out),
          transform: `translateY(${(1 - pill) * 30 - out * 16}px) scale(${0.96 + 0.04 * pill})`,
        }}
      >
        <span style={{ width: 16, height: 16, borderRadius: 99, background: C.sun, boxShadow: `0 0 0 6px ${C.sun}33` }} />
        <BlurWords
          text={text}
          delay={start + 4}
          style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: dark ? '#fff' : C.ink, letterSpacing: '-0.015em' }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Odometer digit roll; non-digits render static. */
export const DigitRoll: React.FC<{ value: string; delay: number; fontSize: number; color: string; font: string; weight?: number }> = ({
  value,
  delay,
  fontSize,
  color,
  font,
  weight = 700,
}) => {
  const frame = useCurrentFrame();
  const lineH = fontSize * 1.08;
  const base: React.CSSProperties = { fontFamily: font, fontSize, fontWeight: weight, lineHeight: `${lineH}px`, color, fontVariantNumeric: 'tabular-nums' };
  return (
    <span style={{ display: 'inline-flex', overflow: 'hidden', height: lineH }}>
      {value.split('').map((ch, i) => {
        const d = '0123456789'.indexOf(ch);
        if (d < 0) return <span key={i} style={{ ...base, width: ch === ' ' ? '0.28em' : undefined }}>{ch === ' ' ? ' ' : ch}</span>;
        const t = interpolate(frame, [delay + i * 4, delay + i * 4 + 30], [0, 1], { ...clamp, easing: Easing.bezier(0.25, 0.8, 0.25, 1) });
        return (
          <span key={i} style={{ display: 'inline-block', height: lineH }}>
            <span style={{ display: 'block', transform: `translateY(${-(10 + d) * t * lineH}px)` }}>
              {'01234567890123456789'.split('').map((x, j) => (
                <span key={j} style={{ ...base, display: 'block' }}>{x}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** Soft light backdrop in site colours. */
export const LightBg: React.FC<{ glowX?: number; glowY?: number }> = ({ glowX = 50, glowY = 45 }) => (
  <AbsoluteFill
    style={{
      background: C.surface,
      backgroundImage: `radial-gradient(1100px 760px at ${glowX}% ${glowY}%, #ffffff 0%, rgba(255,255,255,0) 70%), radial-gradient(900px 600px at 88% 8%, ${C.brandSoft} 0%, rgba(234,246,254,0) 70%)`,
    }}
  />
);

export const DarkBg: React.FC = () => (
  <AbsoluteFill
    style={{
      background: C.ink,
      backgroundImage: `radial-gradient(1200px 800px at 70% 40%, ${C.night} 0%, rgba(6,66,107,0) 70%), radial-gradient(700px 500px at 15% 90%, rgba(58,166,238,0.18) 0%, rgba(58,166,238,0) 70%)`,
    }}
  />
);
