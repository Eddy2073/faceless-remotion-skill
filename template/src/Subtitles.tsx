import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS} from './fonts';
import {SUBTITLE_BOTTOM} from './motion';
import timings from './data/timings.json';
import type {TimingWord} from './types';

const words = (timings.words ?? []) as TimingWord[];

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (words.length === 0) {
    return null;
  }

  const first = words[0].start;
  const lastEnd = words[words.length - 1].end;
  // Fade the capsule in/out; never pop it off between clauses.
  const fadeIn = interpolate(t, [first - 0.14, first + 0.06], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(t, [lastEnd + 0.2, lastEnd + 0.75], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = fadeIn * fadeOut;
  if (opacity <= 0.001) {
    return null;
  }

  const current =
    words.find((w) => t >= w.start && t < w.end) ??
    [...words].reverse().find((w) => t >= w.start) ??
    words[0];

  const clauseWords = words.filter(
    (w) => w.beat === current.beat && w.clause === current.clause,
  );

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 30}}>
      <div
        style={{
          position: 'absolute',
          left: 48,
          right: 48,
          bottom: SUBTITLE_BOTTOM,
          display: 'flex',
          justifyContent: 'center',
          opacity,
        }}
      >
        <div
          style={{
            maxWidth: 940,
            background: 'rgba(22, 16, 12, 0.84)',
            border: '1px solid rgba(255, 252, 247, 0.08)',
            borderRadius: 26,
            padding: '12px 22px 14px',
            boxShadow: '0 16px 36px rgba(20, 12, 8, 0.28)',
            display: 'flex',
            flexWrap: 'nowrap',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: 6,
            overflow: 'hidden',
          }}
        >
          {clauseWords.map((w) => {
            const active = t >= w.start && t < w.end;
            return (
              <span
                key={`${w.beat}-${w.clause}-${w.start}-${w.text}`}
                style={{
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 34,
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  color: active ? '#1C1712' : 'rgba(247, 241, 232, 0.88)',
                  background: active ? '#F3D7A0' : 'transparent',
                  borderRadius: 9,
                  padding: active ? '2px 8px' : '2px 3px',
                  boxShadow: active ? '0 4px 14px rgba(243, 215, 160, 0.28)' : 'none',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
