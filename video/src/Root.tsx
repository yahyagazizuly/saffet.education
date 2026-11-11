import React from 'react';
import { Composition } from 'remotion';
import { Promo, TOTAL } from './Promo';
import { Promo2, TOTAL2 } from './Promo2';

export const Root: React.FC = () => (
  <>
    <Composition id="PromoRU" component={Promo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{ lang: 'ru' as const, bgm: true }} />
    <Composition id="PromoTR" component={Promo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} defaultProps={{ lang: 'tr' as const, bgm: true }} />
    <Composition id="PromoTRv2" component={Promo2} durationInFrames={TOTAL2} fps={30} width={1920} height={1080} defaultProps={{ lang: 'tr' as const, bgm: true }} />
  </>
);
