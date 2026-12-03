import {interpolate, useCurrentFrame} from 'remotion';

/** Crossfade length in frames; composition overlap must match this exactly. */
export const CROSSFADE = 14;

/** Subtitle glass capsule sits this many pixels above the bottom edge. */
export const SUBTITLE_BOTTOM = 160;

/** Stage padding so content sits above the subtitle capsule. */
export const STAGE = {
  paddingTop: 124,
  paddingBottom: 272,
  paddingX: 56,
} as const;

export const stageStyle = {
  padding: `${STAGE.paddingTop}px ${STAGE.paddingX}px ${STAGE.paddingBottom}px`,
  height: 1920,
  boxSizing: 'border-box' as const,
  display: 'flex' as const,
  flexDirection: 'column' as const,
};

/** Pushes the main card block down so it rests just above the subtitle. */
export const sinkStyle = {
  flex: 1,
  display: 'flex' as const,
  flexDirection: 'column' as const,
  justifyContent: 'flex-end' as const,
  gap: 24,
  minHeight: 0,
};

export const useBeatFade = (
  durationInFrames: number,
  options: number | {fade?: number; fadeOut?: boolean} = CROSSFADE,
) => {
  const frame = useCurrentFrame();
  const fade = typeof options === 'number' ? options : (options.fade ?? CROSSFADE);
  const fadeOutEnabled = typeof options === 'number' ? true : options.fadeOut !== false;

  const fadeIn = interpolate(frame, [0, fade], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = fadeOutEnabled
    ? interpolate(frame, [durationInFrames - fade, durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;
  const y = interpolate(frame, [0, fade], [16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(frame, [0, fade], [0.985, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {
    opacity: fadeIn * fadeOut,
    transform: `translateY(${y}px) scale(${scale})`,
  };
};
