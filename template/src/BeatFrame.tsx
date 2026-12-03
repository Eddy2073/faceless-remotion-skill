import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CROSSFADE, useBeatFade} from './motion';

/**
 * All beat fade / translate / scale MUST live on this inner layer.
 * Keep overflow:hidden on the outer AbsoluteFill. Never apply transform
 * to a root-level AbsoluteFill that also covers a blended background —
 * Chrome may composite a vertical ~512px ghost and flicker on cut-outs.
 */
export const BeatFrame: React.FC<{
  durationInFrames: number;
  fade?: number;
  fadeOut?: boolean;
  children: React.ReactNode;
}> = ({durationInFrames, fade = CROSSFADE, fadeOut = true, children}) => {
  const style = useBeatFade(durationInFrames, {fade, fadeOut});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: style.opacity,
          transform: style.transform,
          transformOrigin: 'center top',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
