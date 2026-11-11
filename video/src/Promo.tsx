import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { beatF, C } from './theme';
import { COPY, type Lang } from './i18n';
import { BrandOpen, Hero, Stat, Wall, Explore, Price, FreeCard, Steps, Outro, type SceneProps } from './Scenes';

type Tr = 'zoom' | 'push' | 'whip';

// Single source of truth: scene boundaries on the 122 BPM grid (beat numbers).
const CUT_BEATS = [0, 8, 20, 24, 36, 48, 60, 64, 76, 94];
export const CUTS = CUT_BEATS.map(beatF);
export const TOTAL = CUTS[CUTS.length - 1];
const SCENES: React.FC<SceneProps>[] = [BrandOpen, Hero, Stat, Wall, Explore, Price, FreeCard, Steps, Outro];
const TRANS: Tr[] = ['zoom', 'push', 'zoom', 'whip', 'push', 'zoom', 'push', 'zoom']; // transition at CUTS[i+1]
const TH = 8; // half-overlap in frames

const io = Easing.bezier(0.65, 0, 0.35, 1);

const Wrap: React.FC<{ children: React.ReactNode; dur: number; enter?: Tr; exit?: Tr }> = ({ children, dur, enter, exit }) => {
  const f = useCurrentFrame();
  const W = TH * 2;
  let style: React.CSSProperties = {};
  const tIn = enter ? interpolate(f, [0, W], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io }) : 1;
  const tOut = exit ? interpolate(f, [dur - W, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io }) : 0;
  let tx = 0, ty = 0, sc = 1, blur = 0, op = 1;
  if (enter === 'zoom') { sc *= 0.9 + 0.1 * tIn; blur += (1 - tIn) * 16; op *= tIn; }
  if (enter === 'push') { ty += (1 - tIn) * 1080; }
  if (enter === 'whip') { tx += (1 - tIn) * 1920; blur += Math.sin(tIn * Math.PI) * 10; }
  if (exit === 'zoom') { sc *= 1 + 0.14 * tOut; blur += tOut * 16; op *= 1 - tOut; }
  if (exit === 'push') { ty -= tOut * 520; op *= 1 - tOut * 0.4; }
  if (exit === 'whip') { tx -= tOut * 1920; blur += Math.sin(tOut * Math.PI) * 10; }
  style = {
    transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
    filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    opacity: op,
  };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const Promo: React.FC<{ lang: Lang; bgm?: boolean }> = ({ lang, bgm = true }) => {
  const copy = COPY[lang];
  return (
    <AbsoluteFill style={{ background: C.surface }}>
      {SCENES.map((S, i) => {
        const from = i === 0 ? 0 : CUTS[i] - TH;
        const to = i === SCENES.length - 1 ? TOTAL : CUTS[i + 1] + TH;
        const dur = to - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={S.name}>
            <Wrap dur={dur} enter={i > 0 ? TRANS[i - 1] : undefined} exit={i < SCENES.length - 1 ? TRANS[i] : undefined}>
              <S lang={lang} copy={copy} dur={dur} />
            </Wrap>
          </Sequence>
        );
      })}

      {bgm && (
        <Audio
          src={staticFile('audio/bgm.mp3')}
          volume={(f) =>
            interpolate(f, [0, 12, TOTAL - 55, TOTAL - 2], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }
        />
      )}
      {/* SFX: whoosh lands its peak on each cut (sample peak ≈ 0.42s = 13f) */}
      {CUTS.slice(1, -1).map((c, i) => (
        <Sequence key={`w${i}`} from={c - 13} durationInFrames={22}>
          <Audio src={staticFile('audio/whoosh.wav')} volume={i % 2 ? 0.22 : 0.28} />
        </Sequence>
      ))}
      {/* impact under the outro logo landing */}
      <Sequence from={CUTS[8] - TH + 28} durationInFrames={40}>
        <Audio src={staticFile('audio/impact.wav')} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};
