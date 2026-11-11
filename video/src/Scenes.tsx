import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { PageCam } from './lib/PageCam';
import { C, DISPLAY, SANS, MONO, EASE_OUT, EASE_LAND } from './theme';
import { BlurWords, Caption, DigitRoll, LightBg, DarkBg } from './ui';
import type { Copy, Lang } from './i18n';
import ruLayout from '../public/tex/ru/layout.json';
import trLayout from '../public/tex/tr/layout.json';

type Layout = typeof ruLayout;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export type SceneProps = { lang: Lang; copy: Copy; dur: number };
const L = (lang: Lang): Layout => (lang === 'ru' ? ruLayout : (trLayout as Layout));
const tex = (lang: Lang, f: string) => `tex/${lang}/${f}`;

/* ① Brand open (brand-ink-open, re-skinned): crosshair → logo letterpress → typewriter kicker → 1s+ hold */
export const BrandOpen: React.FC<SceneProps> = ({ copy }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [0, 9], [100, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const h = interpolate(frame, [8, 18], [100, 0], clamp);
  const cross = interpolate(frame, [24, 34], [1, 0], clamp);
  const logoT = interpolate(frame, [12, 34], [0, 1], { ...clamp, easing: EASE_OUT });
  const sweep = interpolate(frame, [30, 52], [-30, 130], clamp);
  const kStart = 36;
  const chars = Math.floor(Math.max(0, frame - kStart) / 0.9);
  const kDone = kStart + copy.kicker.length * 0.9;
  const cursorOn = frame >= kStart && (frame < kDone || (frame < 112 && Math.floor((frame - kDone) / 6) % 2 === 0));
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <LightBg />
      <div style={{ textAlign: 'center', position: 'relative' }}>
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ display: 'block', margin: '0 auto 30px', opacity: cross }}>
          <line x1={32} y1={2} x2={32} y2={62} stroke={C.sun} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={v} />
          <line x1={2} y1={32} x2={62} y2={32} stroke={C.sun} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={h} />
        </svg>
        <div style={{ position: 'relative', display: 'inline-block', marginTop: -94 }}>
          <Img
            src={staticFile('logo.png')}
            style={{
              width: 760,
              display: 'block',
              opacity: logoT,
              transform: `scale(${1.35 - 0.35 * logoT})`,
              filter: `blur(${(1 - logoT) * 10}px)`,
            }}
          />
          {/* single sheen pass clipped to the logo alpha */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              WebkitMaskImage: `url(${staticFile('logo.png')})`,
              WebkitMaskSize: '100% 100%',
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,0.85) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`,
            }}
          />
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 40,
            color: C.muted,
            marginTop: 40,
            height: 50,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <span style={{ whiteSpace: 'pre' }}>{copy.kicker.slice(0, chars)}</span>
          <span style={{ display: 'inline-block', width: 4, height: 42, marginLeft: 6, background: C.brand, opacity: cursorOn ? 1 : 0 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ② Hero: single subject arc — tilted macro on the headline, swing flat, reveal whole hero */
export const Hero: React.FC<SceneProps> = ({ lang, copy, dur }) => {
  const l = L(lang).home;
  const hx = l.h1.x + l.h1.w / 2;
  const hy = l.h1.y + l.h1.h / 2;
  return (
    <AbsoluteFill>
      <PageCam
        src={tex(lang, 'home.png')}
        pageH={l.pageH}
        keys={[
          { frame: 0, cx: hx + 40, cy: hy + 10, zoom: 1.9, rotY: 16, rotX: 7, persp: 1700 },
          { frame: 70, cx: hx + 10, cy: hy + 6, zoom: 1.55, rotY: 5, rotX: 2, persp: 1700 },
          { frame: 140, cx: 960, cy: 540, zoom: 1.0, rotY: 0, rotX: 0, persp: 1700 },
          { frame: dur, cx: 960, cy: 530, zoom: 1.04, rotY: 0, rotX: 0, persp: 1700 },
        ]}
      />
      <Caption text={copy.heroCap} start={118} end={dur - 4} />
    </AbsoluteFill>
  );
};

/* ③ Stat card: odometer number + underline (paper-title-card grammar) */
export const Stat: React.FC<SceneProps> = ({ copy }) => {
  const frame = useCurrentFrame();
  const word = interpolate(frame, [18, 32], [0, 1], { ...clamp, easing: EASE_OUT });
  const ul = interpolate(frame, [26, 44], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <LightBg />
      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 36 }}>
          <DigitRoll value={copy.statNum} delay={6} fontSize={250} color={C.brand} font={DISPLAY} />
          <span
            style={{
              fontFamily: DISPLAY,
              fontWeight: 700,
              fontSize: 120,
              color: C.ink,
              letterSpacing: '-0.02em',
              opacity: word,
              transform: `translateX(${(1 - word) * 40}px)`,
              filter: `blur(${(1 - word) * 12}px)`,
            }}
          >
            {copy.statWord}
          </span>
        </div>
        <div style={{ height: 8, width: 260, margin: '26px auto 0', borderRadius: 4, background: C.sun, transform: `scaleX(${ul})` }} />
        <div style={{ marginTop: 34 }}>
          <BlurWords text={copy.statSub} delay={22} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 56, color: C.muted }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ④ Waterfall wall of real university cards (page-waterfall-wall) */
const Column: React.FC<{ files: string[]; lang: Lang; loopF: number; dir: 1 | -1; offset: number }> = ({ files, lang, loopF, dir, offset }) => {
  const frame = useCurrentFrame();
  const p = ((frame + offset) % loopF) / loopF;
  const y = dir === -1 ? p * -50 : -50 + p * 50;
  return (
    <div style={{ width: 400, display: 'flex', flexDirection: 'column' }}>
      <div style={{ transform: `translateY(${y}%)` }}>
        {[...files, ...files].map((f, i) => (
          <div
            key={i}
            style={{
              marginBottom: 28,
              borderRadius: 18,
              overflow: 'hidden',
              background: '#fff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3), 0 26px 50px -14px rgba(0,0,0,0.55)',
            }}
          >
            <Img src={staticFile(tex(lang, f))} style={{ width: '100%', display: 'block' }} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const Wall: React.FC<SceneProps> = ({ lang, copy, dur }) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, dur], [1.0, 1.07], clamp);
  const t1 = interpolate(frame, [10, 30], [0, 1], { ...clamp, easing: EASE_OUT });
  const cols = [
    ['uni3.png', 'uni0.png', 'uni6.png', 'uni9.png'],
    ['uni1.png', 'uni4.png', 'uni7.png', 'uni10.png'],
    ['uni2.png', 'uni5.png', 'uni8.png', 'uni11.png'],
  ];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <DarkBg />
      <AbsoluteFill style={{ left: 640, zoom: push } as React.CSSProperties}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 28,
            transform: 'perspective(1100px) rotateX(18deg) rotateY(-14deg) scale(1.15)',
            transformOrigin: 'center center',
          }}
        >
          <Column files={cols[0]} lang={lang} loopF={12 * 30} dir={-1} offset={40} />
          <Column files={cols[1]} lang={lang} loopF={9 * 30} dir={1} offset={0} />
          <Column files={cols[2]} lang={lang} loopF={14 * 30} dir={-1} offset={120} />
        </div>
      </AbsoluteFill>
      {/* feather edges into the dark field */}
      <AbsoluteFill style={{ background: `linear-gradient(to right, ${C.ink} 0%, ${C.ink} 30%, rgba(11,22,48,0.6) 42%, rgba(11,22,48,0) 58%)` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(11,22,48,0.85) 0%, rgba(11,22,48,0) 18%, rgba(11,22,48,0) 82%, rgba(11,22,48,0.9) 100%)' }} />
      <AbsoluteFill style={{ justifyContent: 'center', paddingLeft: 130 }}>
        <div style={{ width: 760 }}>
          <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: '0.16em', color: C.glow, textTransform: 'uppercase', opacity: t1 }}>
            Saffet Education
          </div>
          <div style={{ marginTop: 22 }}>
            <BlurWords text={copy.wallTitle} delay={14} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 116, color: '#fff', lineHeight: 1.02, letterSpacing: '-0.025em' }} />
          </div>
          <div style={{ marginTop: 30, maxWidth: 640 }}>
            <BlurWords text={copy.wallSub} delay={26} stagger={3} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 44, lineHeight: 1.3, color: 'rgba(255,255,255,0.78)' }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ⑤ Cities → fields: crane from tilted to flat, then glide down the page */
export const Explore: React.FC<SceneProps> = ({ lang, copy, dur }) => {
  const l = L(lang).home;
  const cy1 = l.cities.y + l.cities.h / 2 + 10;
  const cy2 = l.fields.y + l.fields.h / 2 - 20;
  const mid = Math.round(dur / 2);
  return (
    <AbsoluteFill>
      <PageCam
        src={tex(lang, 'home.png')}
        pageH={l.pageH}
        keys={[
          { frame: 0, cx: 960, cy: cy1 + 120, zoom: 1.0, rotX: 26, rotY: 0, persp: 1800 },
          { frame: 62, cx: 960, cy: cy1, zoom: 1.08, rotX: 0, rotY: 0, persp: 1800 },
          { frame: mid + 4, cx: 960, cy: cy1 + 10, zoom: 1.1, rotX: 0, rotY: 0, persp: 1800 },
          { frame: mid + 40, cx: 960, cy: cy2, zoom: 1.12, rotX: 0, rotY: 0, persp: 1800 },
          { frame: dur, cx: 960, cy: cy2 + 6, zoom: 1.16, rotX: 0, rotY: 0, persp: 1800 },
        ]}
      />
      <Caption text={copy.citiesCap} start={26} end={mid + 6} />
      <Caption text={copy.fieldsCap} start={mid + 34} end={dur - 4} />
    </AbsoluteFill>
  );
};

/* ⑥ Program price: push into the price card, spotlight dims the rest, accent ring draws on */
export const Price: React.FC<SceneProps> = ({ lang, copy, dur }) => {
  const frame = useCurrentFrame();
  const l = L(lang).program;
  const p = l.price;
  const pcx = p.x + p.w / 2;
  const pcy = p.y + p.h / 2;
  const dim = interpolate(frame, [62, 90], [0, 0.62], clamp);
  const ring = interpolate(frame, [80, 108], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const per = 2 * (p.w + p.h + 24);
  return (
    <AbsoluteFill>
      <PageCam
        src={tex(lang, 'program.png')}
        pageH={l.pageH}
        keys={[
          { frame: 0, cx: 960, cy: 560, zoom: 0.96 },
          { frame: 22, cx: 960, cy: 560, zoom: 1.0 },
          { frame: 84, cx: pcx - 30, cy: pcy + 70, zoom: 1.6 },
          { frame: dur, cx: pcx - 30, cy: pcy + 74, zoom: 1.68 },
        ]}
      >
        <div
          style={{
            position: 'absolute',
            left: p.x - 12,
            top: p.y - 12,
            width: p.w + 24,
            height: p.h + 24,
            borderRadius: 28,
            boxShadow: `0 0 0 6000px rgba(11,22,48,${dim})`,
          }}
        />
        <svg style={{ position: 'absolute', left: p.x - 12, top: p.y - 12, overflow: 'visible' }} width={p.w + 24} height={p.h + 24}>
          <rect
            x={0}
            y={0}
            width={p.w + 24}
            height={p.h + 24}
            rx={28}
            fill="none"
            stroke={C.sun}
            strokeWidth={4}
            strokeDasharray={per}
            strokeDashoffset={per * (1 - ring)}
          />
        </svg>
      </PageCam>
      <Caption text={copy.priceCap} start={96} end={dur - 4} dark />
    </AbsoluteFill>
  );
};

/* ⑦ Breath card: words letterpress, one accent word, underline */
export const FreeCard: React.FC<SceneProps> = ({ copy }) => {
  const frame = useCurrentFrame();
  const ul = interpolate(frame, [18, 36], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const sub = interpolate(frame, [16, 30], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <LightBg />
      <div style={{ textAlign: 'center', maxWidth: 1500, position: 'relative' }}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 132,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            color: C.ink,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: '0.24em',
          }}
        >
          {copy.freeWords.map((w, i) => {
            const t = interpolate(frame, [4 + i * 5, 14 + i * 5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.75, 0.3, 1) });
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    display: 'inline-block',
                    opacity: t,
                    transform: `scale(${1.28 - 0.28 * t})`,
                    filter: `blur(${(1 - t) * 8}px)`,
                    color: w.accent ? C.brand : undefined,
                  }}
                >
                  {w.text}
                </span>
                {w.br && <span style={{ flexBasis: '100%', height: 0 }} />}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ height: 8, width: 240, margin: '34px auto 0', borderRadius: 4, background: C.sun, transform: `scaleX(${ul})` }} />
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 50, color: C.muted, marginTop: 30, opacity: sub, transform: `translateY(${(1 - sub) * 14}px)` }}>
          {copy.freeSub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ⑧ Steps section: crane-rise reveal from steep tilt to flat, slow push */
export const Steps: React.FC<SceneProps> = ({ lang, copy, dur }) => {
  const l = L(lang).home;
  const cy = l.steps.y + l.steps.h / 2;
  return (
    <AbsoluteFill>
      <PageCam
        src={tex(lang, 'home.png')}
        pageH={l.pageH}
        keys={[
          { frame: 0, cx: 1000, cy: cy + 160, zoom: 1.25, rotX: 34, rotZ: -4, persp: 1500 },
          { frame: 80, cx: 960, cy: cy - 10, zoom: 1.0, rotX: 0, rotZ: 0, persp: 1500 },
          { frame: dur, cx: 1010, cy: cy - 10, zoom: 1.1, rotX: 0, rotZ: 0, persp: 1500 },
        ]}
      />
      <Caption text={copy.stepsCap} start={70} end={dur - 4} />
    </AbsoluteFill>
  );
};

/* ⑨ Outro — launch "group photo": real cutouts fly in around the logo, CTA, hold */
const RING = [
  { f: 'uni3.png', x: -760, y: -260, r: -8, w: 300 },
  { f: 'city0.png', x: -800, y: 230, r: 6, w: 250 },
  { f: 'uni4.png', x: -380, y: 430, r: -4, w: 270 },
  { f: 'city2.png', x: 400, y: 440, r: 5, w: 240 },
  { f: 'uni7.png', x: 790, y: 240, r: 7, w: 290 },
  { f: 'city1.png', x: 800, y: -250, r: -6, w: 240 },
  { f: 'uni2.png', x: 360, y: -420, r: 4, w: 270 },
  { f: 'city3.png', x: -360, y: -430, r: -5, w: 230 },
];

export const Outro: React.FC<SceneProps> = ({ lang, copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 26, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const cta = interpolate(frame, [52, 68], [0, 1], { ...clamp, easing: EASE_LAND });
  const url = interpolate(frame, [62, 78], [0, 1], { ...clamp, easing: EASE_OUT });
  const drift = interpolate(frame, [40, 260], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      <LightBg />
      {RING.map((c, i) => {
        const delay = 2 + i * 3;
        const t = interpolate(frame, [delay, delay + 26], [0, 1], { ...clamp, easing: EASE_LAND });
        const ang = Math.atan2(c.y, c.x);
        const fromX = Math.cos(ang) * 1500;
        const fromY = Math.sin(ang) * 1100;
        const x = fromX + (c.x - fromX) * t + Math.cos(ang) * drift * 18;
        const y = fromY + (c.y - fromY) * t + Math.sin(ang) * drift * 12;
        const rot = c.r + (1 - t) * c.r * 4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 960 + x - c.w / 2,
              top: 540 + y - c.w * 0.55,
              width: c.w,
              transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * Math.min(t, 1)})`,
              borderRadius: 18,
              overflow: 'hidden',
              background: '#fff',
              boxShadow: '0 2px 6px rgba(11,22,48,0.10), 0 30px 60px -20px rgba(11,22,48,0.35)',
              opacity: Math.min(1, t * 2),
            }}
          >
            <Img src={staticFile(tex(lang, c.f))} style={{ width: '100%', display: 'block' }} />
          </div>
        );
      })}
      {/* soft white halo so the lockup reads over the cards */}
      <AbsoluteFill style={{ background: 'radial-gradient(560px 330px at 50% 50%, rgba(244,245,247,0.97) 40%, rgba(244,245,247,0) 100%)', opacity: logo }} />
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <Img src={staticFile('logo.png')} style={{ width: 600, display: 'block', margin: '0 auto', opacity: Math.min(1, logo * 1.4), transform: `scale(${0.7 + 0.3 * logo})` }} />
        <div
          style={{
            marginTop: 34,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            padding: '24px 46px',
            borderRadius: 999,
            background: C.brand,
            color: '#fff',
            fontFamily: DISPLAY,
            fontWeight: 700,
            fontSize: 46,
            boxShadow: `0 20px 50px -14px ${C.brand}aa`,
            opacity: cta,
            transform: `translateY(${(1 - cta) * 26}px) scale(${0.9 + 0.1 * cta})`,
          }}
        >
          {copy.cta} <span style={{ fontFamily: SANS }}>→</span>
        </div>
        <div style={{ marginTop: 28, fontFamily: SANS, fontWeight: 600, fontSize: 38, color: C.ink, opacity: url, transform: `translateY(${(1 - url) * 12}px)` }}>
          {copy.url}
          <span style={{ color: C.muted, fontWeight: 500 }}>{'  ·  '}</span>
          <span style={{ color: C.success }}>WhatsApp {copy.phone}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
