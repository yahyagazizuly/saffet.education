// v2 cut (Turkish): 10 scenes on the 122 BPM grid, tighter and more dynamic than v1.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { beatF, C } from './theme';
import { COPY, type Lang } from './i18n';
import { Stat, Wall, FreeCard, type SceneProps } from './Scenes';
import { BrandOpen2, Hero2, Search, SEARCH_CLICKS, Explore2, Program2, Steps2, Outro2 } from './Scenes2';

type Tr = 'zoom' | 'push' | 'whip' | 'none';

const CUT_BEATS = [0, 6, 14, 28, 32, 40, 50, 66, 70, 80, 94];
export const CUTS2 = CUT_BEATS.map(beatF);
export const TOTAL2 = CUTS2[CUTS2.length - 1];
const SCENES: React.FC<SceneProps>[] = [BrandOpen2, Hero2, Search, Stat, Wall, Explore2, Program2, FreeCard, Steps2, Outro2];
const TRANS: Tr[] = ['zoom', 'none', 'push', 'zoom', 'whip', 'push', 'zoom', 'push', 'zoom'];
const TH = 7;
const io = Easing.bezier(0.65, 0, 0.35, 1);

const Wrap: React.FC<{ children: React.ReactNode; dur: number; enter?: Tr; exit?: Tr }> = ({ children, dur, enter, exit }) => {
  const f = useCurrentFrame();
  const W = TH * 2;
  const tIn = enter && enter !== 'none' ? interpolate(f, [0, W], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io }) : 1;
  const tOut = exit && exit !== 'none' ? interpolate(f, [dur - W, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io }) : 0;
  let tx = 0, ty = 0, sc = 1, blur = 0, op = 1;
  if (enter === 'zoom') { sc *= 0.9 + 0.1 * tIn; blur += (1 - tIn) * 16; op *= tIn; }
  if (enter === 'push') { ty += (1 - tIn) * 1080; }
  if (enter === 'whip') { tx += (1 - tIn) * 1920; blur += Math.sin(tIn * Math.PI) * 10; }
  if (exit === 'zoom') { sc *= 1 + 0.14 * tOut; blur += tOut * 16; op *= 1 - tOut; }
  if (exit === 'push') { ty -= tOut * 520; op *= 1 - tOut * 0.4; }
  if (exit === 'whip') { tx -= tOut * 1920; blur += Math.sin(tOut * Math.PI) * 10; }
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${sc})`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined, opacity: op }}>
      {children}
    </AbsoluteFill>
  );
};

const range = (i: number) => {
  // 'none' joins are hard cuts with no overlap (continuous camera across the cut)
  const from = i === 0 ? 0 : CUTS2[i] - (TRANS[i - 1] === 'none' ? 0 : TH);
  const to = i === SCENES.length - 1 ? TOTAL2 : CUTS2[i + 1] + (TRANS[i] === 'none' ? 0 : TH);
  return { from, dur: to - from };
};

export const Promo2: React.FC<{ lang: Lang; bgm?: boolean }> = ({ lang, bgm = true }) => {
  const copy = COPY[lang];
  const search = range(2);
  return (
    <AbsoluteFill style={{ background: C.surface }}>
      {SCENES.map((S, i) => {
        const { from, dur } = range(i);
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
          volume={(f) => interpolate(f, [0, 12, TOTAL2 - 55, TOTAL2 - 2], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      )}
      {CUTS2.slice(1, -1).map((c, i) =>
        TRANS[i] === 'none' ? null : (
          <Sequence key={`w${i}`} from={c - 13} durationInFrames={22}>
            <Audio src={staticFile('audio/whoosh.wav')} volume={i % 2 ? 0.22 : 0.28} />
          </Sequence>
        ),
      )}
      {SEARCH_CLICKS.map((c, i) => (
        <Sequence key={`c${i}`} from={search.from + c - 1} durationInFrames={8}>
          <Audio src={staticFile('audio/click.wav')} volume={0.55} />
        </Sequence>
      ))}
      <Sequence from={range(9).from + 28} durationInFrames={40}>
        <Audio src={staticFile('audio/impact.wav')} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
