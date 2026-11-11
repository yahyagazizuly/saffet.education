// v2 scenes (Turkish cut): smoother opening, short hero arc, cursor filter demo,
// animated field drawings, block-by-block program tour, sequential steps, keychain outro.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { PageCam, type CamKey } from './lib/PageCam';
import { C, DISPLAY, SANS, EASE_OUT } from './theme';
import { Caption, LightBg } from './ui';
import { FieldArt, fieldKeyFromHref } from './FieldArt';
import { camSpeed, toScreen } from './cam';
import type { SceneProps } from './Scenes';
import L1 from '../public/tex/tr/layout.json';
import L2 from '../public/tex/tr/layout-v2.json';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const tex = (f: string) => `tex/tr/${f}`;
const HOME_H = L1.home.pageH;

/** Pop-in for page blocks: rise + scale + blur → settle with a soft overshoot. */
const usePop = (at: number, dist = 70) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } });
  const op = interpolate(frame, [at, at + 8], [0, 1], clamp);
  return {
    opacity: op,
    transform: `translateY(${(1 - k) * dist}px) scale(${0.95 + 0.05 * k})`,
    filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined,
  } as React.CSSProperties;
};

const PagePop: React.FC<{ src: string; box: { x: number; y: number; w: number; h: number }; at: number; dist?: number; shadow?: boolean }> = ({
  src,
  box,
  at,
  dist,
  shadow,
}) => {
  const style = usePop(at, dist);
  const frame = useCurrentFrame();
  // shadow lifts while flying in, lands flat (contact-shadow-lift)
  const lift = shadow ? interpolate(frame, [at, at + 18], [1, 0], clamp) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        transformOrigin: '50% 30%',
        boxShadow: lift > 0.01 ? `0 ${30 * lift}px ${60 * lift}px -20px rgba(11,22,48,${0.35 * lift})` : undefined,
        borderRadius: 18,
        ...style,
      }}
    >
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};

/* ① Brand: logo letterpress + sheen + typewriter kicker (no crosshair) */
export const BrandOpen2: React.FC<SceneProps> = ({ copy }) => {
  const frame = useCurrentFrame();
  const logoT = interpolate(frame, [4, 28], [0, 1], { ...clamp, easing: EASE_OUT });
  const sweep = interpolate(frame, [22, 46], [-30, 130], clamp);
  const kStart = 26;
  const per = 0.75;
  const chars = Math.floor(Math.max(0, frame - kStart) / per);
  const kDone = kStart + copy.kicker.length * per;
  const cursorOn = frame >= kStart && (frame < kDone || Math.floor((frame - kDone) / 6) % 2 === 0);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <LightBg />
      <div style={{ textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Img
            src={staticFile('logo.png')}
            style={{ width: 760, display: 'block', opacity: logoT, transform: `scale(${1.3 - 0.3 * logoT})`, filter: `blur(${(1 - logoT) * 10}px)` }}
          />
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
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, color: C.muted, marginTop: 40, height: 50, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <span style={{ whiteSpace: 'pre' }}>{copy.kicker.slice(0, chars)}</span>
          <span style={{ display: 'inline-block', width: 4, height: 42, marginLeft: 6, background: C.brand, opacity: cursorOn ? 1 : 0 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ② Hero: quick tilted macro (~1.3s) → flat hero, ends on the search framing used by the next scene */
const HERO_END: CamKey = { frame: 0, cx: 960, cy: 600, zoom: 1.08, rotX: 0, rotY: 0, persp: 1700 };
export const Hero2: React.FC<SceneProps> = ({ copy, dur }) => {
  const h1 = L1.home.h1;
  const hx = h1.x + h1.w / 2;
  const hy = h1.y + h1.h / 2;
  return (
    <AbsoluteFill>
      <PageCam
        src={tex('home.png')}
        pageH={HOME_H}
        keys={[
          { frame: 0, cx: hx + 30, cy: hy, zoom: 1.75, rotY: 13, rotX: 5, persp: 1700 },
          { frame: 40, cx: 960, cy: 540, zoom: 1.0, rotY: 0, rotX: 0, persp: 1700 },
          { ...HERO_END, frame: dur },
        ]}
      />
      <Caption text={copy.heroCap} start={34} end={dur - 10} />
    </AbsoluteFill>
  );
};

/* ③ Search demo: cursor picks Fakülte → Düzey → Dil, presses Ara, lands on real results */
const S = L2.search;
type Pick = { name: 'field' | 'degree' | 'language'; open: number; pick: number; items: string[]; target: number };
const PICKS: Pick[] = [
  { name: 'field', open: 40, pick: 62, items: S.options.field.slice(-6), target: 5 },
  { name: 'degree', open: 82, pick: 100, items: S.options.degree.slice(1, 7), target: 1 },
  { name: 'language', open: 118, pick: 136, items: S.options.language.slice(1, 7), target: 1 },
];
const ARA_CLICK = 156;
export const SEARCH_CLICKS = [...PICKS.flatMap((p) => [p.open, p.pick]), ARA_CLICK];
const RESULTS_AT = 166;

const SEARCH_KEYS: CamKey[] = [
  { frame: 0, cx: HERO_END.cx, cy: HERO_END.cy, zoom: HERO_END.zoom },
  { frame: 30, cx: 960, cy: 715, zoom: 1.32 },
  { frame: 150, cx: 990, cy: 715, zoom: 1.36 },
  { frame: 175, cx: 1100, cy: 700, zoom: 1.7 },
];

const Dropdown: React.FC<{ p: Pick }> = ({ p }) => {
  const frame = useCurrentFrame();
  const sel = S.sel[p.name];
  const open = interpolate(frame, [p.open, p.open + 7], [0, 1], { ...clamp, easing: EASE_OUT });
  const close = interpolate(frame, [p.pick + 3, p.pick + 9], [0, 1], clamp);
  if (frame < p.open || frame > p.pick + 10) return null;
  const rowH = 46;
  // hover glides from the first row to the target, then the click flashes it
  const hover = interpolate(frame, [p.open + 6, p.pick - 3], [0, p.target], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const press = interpolate(frame, [p.pick - 1, p.pick + 1, p.pick + 4], [0, 1, 0.6], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: sel.x,
        top: sel.y + sel.h + 6,
        width: Math.max(sel.w, 300),
        padding: 6,
        borderRadius: 14,
        background: '#fff',
        border: `1px solid ${C.line}`,
        boxShadow: '0 2px 6px rgba(11,22,48,0.08), 0 24px 48px -16px rgba(11,22,48,0.35)',
        transformOrigin: 'top center',
        opacity: open * (1 - close),
        transform: `translateY(${(1 - open) * -8}px) scaleY(${0.92 + 0.08 * open})`,
        fontFamily: SANS,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 6,
          right: 6,
          top: 6 + hover * rowH,
          height: rowH,
          borderRadius: 10,
          background: press > 0 ? C.brand : C.brandSoft,
          opacity: 1,
        }}
      />
      {p.items.map((it, i) => {
        const active = Math.abs(hover - i) < 0.5;
        return (
          <div
            key={i}
            style={{
              position: 'relative',
              height: rowH,
              display: 'flex',
              alignItems: 'center',
              padding: '0 14px',
              fontSize: 17,
              fontWeight: active ? 600 : 500,
              color: active && press > 0 ? '#fff' : active ? C.brandDeep : C.ink,
            }}
          >
            {it}
          </div>
        );
      })}
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <div style={{ position: 'absolute', left: x - 4, top: y - 2, transform: `scale(${1 - 0.16 * press})`, transformOrigin: '4px 2px' }}>
    <svg width={44} height={52} viewBox="0 0 22 26" style={{ filter: 'drop-shadow(0 6px 10px rgba(11,22,48,0.35))' }}>
      <path d="M2 1.5v19.5l5.2-4.6 3.4 7.6 3.6-1.6-3.4-7.4 7-.4Z" fill={C.ink} stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  </div>
);

const Ripple: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + 18], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  const r = 14 + 46 * t;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        border: `3px solid ${C.brand}`,
        opacity: 1 - t,
      }}
    />
  );
};

export const Search: React.FC<SceneProps> = ({ copy, dur }) => {
  const frame = useCurrentFrame();
  // cursor path (page space) through the click targets; glides with in-out easing
  const target = (name: Pick['name']) => ({ x: S.sel[name].x + S.sel[name].w * 0.42, y: S.sel[name].y + S.sel[name].h * 0.55 });
  const itemPos = (p: Pick) => ({ x: S.sel[p.name].x + 90, y: S.sel[p.name].y + S.sel[p.name].h + 12 + p.target * 46 + 23 });
  const ara = { x: S.btn.x + S.btn.w / 2, y: S.btn.y + S.btn.h / 2 };
  const clicks = [...PICKS.flatMap((p) => [{ f: p.open, ...target(p.name) }, { f: p.pick, ...itemPos(p) }]), { f: ARA_CLICK, ...ara }];
  const pts: { f: number; x: number; y: number }[] = [
    { f: 14, x: 1500, y: 1000 },
    ...PICKS.flatMap((p) => [
      { f: p.open - 1, ...target(p.name) },
      { f: p.open + 4, ...target(p.name) },
      { f: p.pick - 1, ...itemPos(p) },
      { f: p.pick + 4, ...itemPos(p) },
    ]),
    { f: ARA_CLICK - 1, ...ara },
    { f: dur, ...ara },
  ];
  let a = pts[0], b = pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) if (frame >= pts[i].f && frame <= pts[i + 1].f) { a = pts[i]; b = pts[i + 1]; break; }
  const tt = a.f === b.f ? 1 : interpolate(frame, [a.f, b.f], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.2, 1) });
  const cp = { x: a.x + (b.x - a.x) * tt, y: a.y + (b.y - a.y) * tt };
  const scr = toScreen(SEARCH_KEYS, frame, cp.x, cp.y);
  const press = SEARCH_CLICKS.reduce((m, c) => Math.max(m, interpolate(frame, [c - 2, c, c + 5], [0, 1, 0], clamp)), 0);
  const cursorIn = interpolate(frame, [14, 22], [0, 1], clamp);

  // filter states crossfade in as each option is picked
  const st = (i: number) => (i === 0 ? 1 : interpolate(frame, [PICKS[i - 1].pick + 2, PICKS[i - 1].pick + 7], [0, 1], clamp));
  const araPress = interpolate(frame, [ARA_CLICK - 1, ARA_CLICK + 1, ARA_CLICK + 7], [0, 1, 0], clamp);

  // hand-off to the results page: zoom-through into the result list
  const res = interpolate(frame, [RESULTS_AT, RESULTS_AT + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const R = L2.results;
  const resKeys: CamKey[] = [
    { frame: RESULTS_AT, cx: 1060, cy: 470, zoom: 1.3 },
    { frame: dur, cx: 1080, cy: 760, zoom: 1.18 },
  ];
  const blur = Math.min(8, camSpeed(SEARCH_KEYS, frame) * 0.04);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - res, transform: `scale(${1 + 0.12 * res})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        <PageCam src={tex('home.png')} pageH={HOME_H} keys={SEARCH_KEYS}>
          {[1, 2, 3].map((i) => (
            <Img key={i} src={staticFile(tex(`search-s${i}.png`))} style={{ position: 'absolute', left: S.clip.x, top: S.clip.y, width: S.clip.width, height: S.clip.height, opacity: st(i) }} />
          ))}
          {/* Ara button press flash */}
          <div style={{ position: 'absolute', left: S.btn.x, top: S.btn.y, width: S.btn.w, height: S.btn.h, borderRadius: 10, background: '#fff', opacity: araPress * 0.35 }} />
          {PICKS.map((p, i) => (
            <Dropdown key={i} p={p} />
          ))}
        </PageCam>
        {clicks.map((c, i) => {
          const s = toScreen(SEARCH_KEYS, c.f, c.x, c.y);
          return <Ripple key={i} x={s.x} y={s.y} at={c.f} />;
        })}
        <div style={{ opacity: cursorIn }}>
          <Cursor x={scr.x} y={scr.y} press={press} />
        </div>
      </AbsoluteFill>
      {res > 0 && (
        <AbsoluteFill style={{ opacity: res, transform: `scale(${0.94 + 0.06 * res})` }}>
          <PageCam src={tex('results.png')} pageH={R.pageH} keys={resKeys} />
        </AbsoluteFill>
      )}
      <Caption text={copy.searchCap} start={30} end={dur - 6} top />
    </AbsoluteFill>
  );
};

/* ⑤ Cities → fields; the four drawings draw themselves smoothly as the camera arrives */
export const Explore2: React.FC<SceneProps> = ({ copy, dur }) => {
  const h = L1.home;
  const cy1 = h.cities.y + h.cities.h / 2 + 10;
  const cy2 = h.fields.y + h.fields.h / 2 - 20;
  const ARRIVE = 72;
  return (
    <AbsoluteFill>
      <PageCam
        src={tex('home-noart.png')}
        pageH={HOME_H}
        keys={[
          { frame: 0, cx: 960, cy: cy1 + 120, zoom: 1.0, rotX: 24, rotY: 0, persp: 1800 },
          { frame: 34, cx: 960, cy: cy1, zoom: 1.08, rotX: 0, rotY: 0, persp: 1800 },
          { frame: 48, cx: 960, cy: cy1 + 8, zoom: 1.1, rotX: 0, rotY: 0, persp: 1800 },
          { frame: ARRIVE + 6, cx: 960, cy: cy2, zoom: 1.15, rotX: 0, rotY: 0, persp: 1800 },
          { frame: dur, cx: 960, cy: cy2 + 6, zoom: 1.2, rotX: 0, rotY: 0, persp: 1800 },
        ]}
      >
        {L2.fields.map((f, i) => (
          <FieldArt
            key={i}
            field={fieldKeyFromHref(f.href)}
            start={ARRIVE - 8 + i * 6}
            style={{ position: 'absolute', left: f.art.x, top: f.art.y, width: f.art.w, height: f.art.h }}
          />
        ))}
      </PageCam>
      <Caption text={copy.citiesCap} start={16} end={ARRIVE - 14} />
      <Caption text={copy.fieldsCap} start={ARRIVE + 10} end={dur - 6} />
    </AbsoluteFill>
  );
};

/* ⑥ Program page assembles block by block down the left column, then the camera swings right to the price card */
export const Program2: React.FC<SceneProps> = ({ copy, dur }) => {
  const frame = useCurrentFrame();
  const P = L2.program;
  const B = P.blocks;
  const lx = B[0].x + B[0].w / 2;
  const mid = (i: number) => B[i].y + B[i].h / 2;
  const pr = P.price;
  const PRICE_AT = 168;
  const keys: CamKey[] = [
    { frame: 0, cx: 960, cy: 600, zoom: 1.0 },
    { frame: 26, cx: lx, cy: mid(0), zoom: 1.3 },
    { frame: 46, cx: lx, cy: mid(0) + 20, zoom: 1.32 },
    { frame: 66, cx: lx, cy: mid(1), zoom: 1.34 },
    { frame: 82, cx: lx, cy: mid(1) + 15, zoom: 1.36 },
    { frame: 104, cx: lx, cy: mid(2), zoom: 1.22 },
    { frame: 120, cx: lx, cy: mid(2) + 15, zoom: 1.24 },
    { frame: 140, cx: lx, cy: (mid(3) + mid(4)) / 2 - 40, zoom: 1.18 },
    { frame: 150, cx: lx, cy: (mid(3) + mid(4)) / 2 - 30, zoom: 1.19 },
    { frame: PRICE_AT, cx: pr.x + pr.w / 2 - 40, cy: pr.y + pr.h / 2 + 40, zoom: 1.55 },
    { frame: dur, cx: pr.x + pr.w / 2 - 40, cy: pr.y + pr.h / 2 + 46, zoom: 1.62 },
  ];
  const pops = [10, 50, 88, 126, 134];
  const blur = Math.min(10, camSpeed(keys, frame) * 0.035);
  const dim = interpolate(frame, [PRICE_AT - 4, PRICE_AT + 14], [0, 0.6], clamp);
  const ring = interpolate(frame, [PRICE_AT + 6, PRICE_AT + 30], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const per = 2 * (pr.w + pr.h + 24);
  return (
    <AbsoluteFill style={{ filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      <PageCam src={tex('program-bare.png')} pageH={P.pageH} keys={keys}>
        {B.map((b, i) => (
          <PagePop key={i} src={tex(`pblock${i}.png`)} box={b} at={pops[i]} shadow />
        ))}
        <PagePop src={tex('pprice.png')} box={pr} at={16} dist={50} shadow />
        <div style={{ position: 'absolute', left: pr.x - 12, top: pr.y - 12, width: pr.w + 24, height: pr.h + 24, borderRadius: 28, boxShadow: `0 0 0 6000px rgba(11,22,48,${dim})` }} />
        <svg style={{ position: 'absolute', left: pr.x - 12, top: pr.y - 12, overflow: 'visible' }} width={pr.w + 24} height={pr.h + 24}>
          <rect x={0} y={0} width={pr.w + 24} height={pr.h + 24} rx={28} fill="none" stroke={C.sun} strokeWidth={4} strokeDasharray={per} strokeDashoffset={per * (1 - ring)} />
        </svg>
      </PageCam>
      <Caption text={copy.programCap} start={30} end={PRICE_AT - 18} />
      <Caption text={copy.priceCap} start={PRICE_AT + 14} end={dur - 6} dark />
    </AbsoluteFill>
  );
};

/* ⑧ Steps: the four steps arrive one after another like on the site */
export const Steps2: React.FC<SceneProps> = ({ copy, dur }) => {
  const st = L2.steps;
  const cy = st.section.y + st.section.h / 2;
  return (
    <AbsoluteFill>
      <PageCam
        src={tex('home-nosteps.png')}
        pageH={HOME_H}
        keys={[
          { frame: 0, cx: 1000, cy: cy + 140, zoom: 1.2, rotX: 30, rotZ: -3, persp: 1500 },
          { frame: 34, cx: 980, cy: cy, zoom: 1.0, rotX: 0, rotZ: 0, persp: 1500 },
          { frame: dur, cx: 1120, cy: cy + 10, zoom: 1.14, rotX: 0, rotZ: 0, persp: 1500 },
        ]}
      >
        {st.items.map((b, i) => (
          <StepItem key={i} i={i} box={b} at={22 + i * 17} />
        ))}
      </PageCam>
      <Caption text={copy.stepsCap} start={96} end={dur - 6} />
    </AbsoluteFill>
  );
};

const StepItem: React.FC<{ i: number; box: { x: number; y: number; w: number; h: number }; at: number }> = ({ i, box, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 130, mass: 0.8 } });
  const op = interpolate(frame, [at, at + 7], [0, 1], clamp);
  // connector (left 23px, from 56px down) is revealed top→bottom with a clip, like the site's progress line
  const line = interpolate(frame, [at + 6, at + 22], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h }}>
      <div style={{ position: 'absolute', inset: 0, opacity: op, transform: `translateX(${(1 - k) * 90}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined, clipPath: `inset(0 0 ${(1 - line) * 70}% 0)` }}>
        <Img src={staticFile(tex(`step${i}.png`))} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
    </div>
  );
};

/* ⑨ Outro: cards hang like keychains — soft drop-in, then slow pendulum sway */
type Charm = { src: string; field?: string; x: number; y: number; w: number; phase: number };
const CHARMS: Charm[] = [
  { src: 'uni3.png', x: -770, y: -250, w: 250, phase: 0.0 },
  { src: 'field0.png', field: '/tr/study/medicine', x: -790, y: 245, w: 225, phase: 1.3 },
  { src: 'uni4.png', x: -390, y: 400, w: 200, phase: 2.1 },
  { src: 'field2.png', field: '/tr/study/engineering', x: 400, y: 400, w: 190, phase: 0.7 },
  { src: 'uni7.png', x: 790, y: 245, w: 245, phase: 1.9 },
  { src: 'field1.png', field: '/tr/study/business', x: 790, y: -250, w: 220, phase: 2.6 },
  { src: 'uni2.png', x: 380, y: -360, w: 200, phase: 0.4 },
  { src: 'field3.png', field: '/tr/study/computer-science', x: -380, y: -365, w: 190, phase: 1.6 },
];

const CharmCard: React.FC<{ c: Charm; i: number }> = ({ c, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = 2 + i * 4;
  const k = spring({ frame: frame - at, fps, config: { damping: 22, stiffness: 70, mass: 1.1 } });
  const t = (frame - at) / fps;
  // pendulum: an initial swing that decays into a slow, constant sway; all sines → perfectly smooth
  const swing = t > 0 ? 9 * Math.exp(-t / 0.9) * Math.sin(t * 3.2 + c.phase) : 0;
  const sway = 2.6 * Math.sin(t * 1.7 + c.phase);
  const bob = 7 * Math.sin(t * 1.25 + c.phase * 1.3);
  const ang = Math.atan2(c.y, c.x);
  const fromX = Math.cos(ang) * 420;
  const fromY = Math.sin(ang) * 320 - 120;
  const x = c.x + fromX * (1 - k);
  const y = c.y + fromY * (1 - k) + bob;
  const hRatio = c.field ? 361 / 301 : 920 / 808;
  const h = c.w * hRatio;
  const s = c.w / 301;
  return (
    <div
      style={{
        position: 'absolute',
        left: 960 + x - c.w / 2,
        top: 540 + y - h / 2 - 44,
        width: c.w,
        opacity: interpolate(frame, [at, at + 10], [0, 1], clamp),
        transform: `rotate(${swing + sway}deg) scale(${0.9 + 0.1 * k})`,
        transformOrigin: `50% 0px`,
      }}
    >
      {/* keyring + short strap */}
      <svg width={c.w} height={50} style={{ display: 'block', overflow: 'visible' }}>
        <circle cx={c.w / 2} cy={14} r={12} fill="none" stroke="#9aa3b2" strokeWidth={4} />
        <circle cx={c.w / 2} cy={14} r={12} fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.7} strokeDasharray="10 60" />
        <rect x={c.w / 2 - 5} y={24} width={10} height={26} rx={4} fill={C.brand} />
      </svg>
      <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: '0 2px 6px rgba(11,22,48,0.10), 0 30px 60px -20px rgba(11,22,48,0.35)' }}>
        <Img src={staticFile(tex(c.src))} style={{ width: '100%', display: 'block' }} />
        {c.field && (
          <FieldArt
            field={fieldKeyFromHref(c.field)}
            start={at + 10}
            style={{ position: 'absolute', left: 35.5 * s, top: 57 * s, width: 230 * s, height: 229 * s }}
          />
        )}
      </div>
    </div>
  );
};

export const Outro2: React.FC<SceneProps> = ({ copy }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 26, fps, config: { damping: 20, stiffness: 90, mass: 1 } });
  const cta = spring({ frame: frame - 48, fps, config: { damping: 18, stiffness: 110 } });
  const url = interpolate(frame, [60, 78], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      <LightBg />
      {CHARMS.map((c, i) => (
        <CharmCard key={i} c={c} i={i} />
      ))}
      <AbsoluteFill style={{ background: 'radial-gradient(560px 330px at 50% 50%, rgba(244,245,247,0.97) 40%, rgba(244,245,247,0) 100%)', opacity: logo }} />
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <Img src={staticFile('logo.png')} style={{ width: 600, display: 'block', margin: '0 auto', opacity: Math.min(1, logo * 1.4), transform: `scale(${0.8 + 0.2 * logo})`, filter: `blur(${(1 - Math.min(1, logo)) * 8}px)` }} />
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
            opacity: Math.min(1, cta * 1.5),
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
