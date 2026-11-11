import { interpolate, Easing } from 'remotion';
import type { CamKey } from './lib/PageCam';

export const CAM_EASE = Easing.bezier(0.33, 0, 0.15, 1);

/** Same interpolation PageCam uses, so overlays / motion blur can follow the camera. */
export const camAt = (keys: CamKey[], frame: number, ease = CAM_EASE) => {
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    if (frame >= keys[i].frame && frame <= keys[i + 1].frame) { a = keys[i]; b = keys[i + 1]; break; }
  }
  const t = a.frame === b.frame ? 1 : interpolate(frame, [a.frame, b.frame], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const l = (x: number, y: number) => x + (y - x) * t;
  return { cx: l(a.cx, b.cx), cy: l(a.cy, b.cy), zoom: l(a.zoom, b.zoom) };
};

/** Page point → screen point for a flat (no rotation) PageCam. */
export const toScreen = (keys: CamKey[], frame: number, px: number, py: number) => {
  const c = camAt(keys, frame);
  return { x: 960 + (px - c.cx) * c.zoom, y: 540 + (py - c.cy) * c.zoom, zoom: c.zoom };
};

/** Screen-space speed of the camera (px/frame), for speed-scaled motion blur. */
export const camSpeed = (keys: CamKey[], frame: number) => {
  const a = camAt(keys, frame - 0.5);
  const b = camAt(keys, frame + 0.5);
  return Math.hypot((b.cx - a.cx) * b.zoom, (b.cy - a.cy) * b.zoom) + Math.abs(b.zoom - a.zoom) * 900;
};
