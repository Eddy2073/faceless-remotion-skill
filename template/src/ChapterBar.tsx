import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS} from './fonts';
import {theme} from './theme';
import script from '../examples/sample-script.json';
import timings from './data/timings.json';
import type {TimingBeat, VideoScript} from './types';

const videoScript = script as VideoScript;
const chapters = videoScript.beats.map((beat, i) => ({
  id: i + 1,
  label: beat.label || `0${i + 1}`,
}));

export const ChapterBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const beats = (timings.beats ?? []) as TimingBeat[];
  const current = [...beats].reverse().find((b) => t >= b.start - 0.12)?.index ?? 1;
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 20}}>
      <div style={{position: 'absolute', left: 48, right: 48, top: 26}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14}}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 1.2,
              color: theme.ink,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {videoScript.kicker ?? ''}
          </div>
          <div
            style={{
              flex: 1,
              height: 5,
              borderRadius: 99,
              background: 'rgba(28, 23, 18, 0.10)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progress * 100}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${theme.gold} 0%, ${theme.accent} 100%)`,
              }}
            />
          </div>
        </div>
        <div
          style={{
            marginTop: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {chapters.map((ch) => {
            const active = ch.id === current;
            const passed = ch.id < current;
            return (
              <div
                key={ch.id}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontFamily: FONT_SANS,
                  fontWeight: 700,
                  fontSize: 20,
                  letterSpacing: 0.4,
                  color: active ? '#FFFCF7' : passed ? theme.accentDeep : theme.inkMute,
                  background: active ? theme.ink : passed ? 'rgba(212, 82, 47, 0.10)' : 'transparent',
                  borderRadius: 999,
                  padding: '7px 0',
                  border: active
                    ? 'none'
                    : passed
                      ? '1px solid rgba(212, 82, 47, 0.14)'
                      : '1px solid transparent',
                }}
              >
                {String(ch.id).padStart(2, '0')} {ch.label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
