import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS, FONT_SERIF} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {sinkStyle, stageStyle} from '../motion';
import {theme} from '../theme';
import type {CloseBeat} from '../types';

export const ClosingCard: React.FC<{durationInFrames: number; beat: CloseBeat; fadeOut?: boolean}> = ({
  durationInFrames,
  beat,
  fadeOut = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (delay: number, stiffness = 110) =>
    spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: {damping: 14, mass: 0.66, stiffness},
    });

  const target = beat.score ?? 9.8;
  const outOf = beat.scoreOutOf ?? 10;
  const score = interpolate(
    spring({frame: Math.max(0, frame - 22), fps, config: {damping: 16, mass: 0.85, stiffness: 70}}),
    [0, 1],
    [0, target],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const ring = spring({frame: Math.max(0, frame - 22), fps, config: {damping: 18, stiffness: 60, mass: 0.9}});
  const sCard = enter(16, 100);

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={{...stageStyle, alignItems: 'center', textAlign: 'center'}}>
        {beat.eyebrow ? (
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 3,
              color: theme.inkMute,
              opacity: enter(0),
              transform: `translateY(${(1 - enter(0)) * 14}px)`,
            }}
          >
            {beat.eyebrow}
          </div>
        ) : null}
        <div
          style={{
            marginTop: 28,
            fontFamily: FONT_SERIF,
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1.25,
            color: theme.ink,
            letterSpacing: -0.8,
            opacity: enter(6),
            transform: `translateY(${(1 - enter(6)) * 28}px)`,
          }}
        >
          {beat.title}
          {beat.highlight ? (
            <>
              <br />
              <span style={{position: 'relative', display: 'inline-block'}}>
                <span style={{position: 'absolute', left: -8, right: -8, bottom: 6, height: 22, background: theme.gold, borderRadius: 7}} />
                <span style={{position: 'relative'}}>{beat.highlight}</span>
              </span>
            </>
          ) : null}
        </div>

        <div style={{...sinkStyle, alignItems: 'center', width: '100%'}}>
          <div
            style={{
              marginTop: 12,
              width: 520,
              borderRadius: 32,
              background: theme.card,
              border: '1px solid rgba(255,255,255,0.75)',
              boxShadow: theme.shadow,
              padding: '32px 28px 28px',
              opacity: sCard,
              transform: `translateY(${(1 - sCard) * 36}px) scale(${0.94 + 0.06 * sCard})`,
            }}
          >
            <div style={{position: 'relative', width: 168, height: 168, margin: '0 auto 12px'}}>
              <svg width="168" height="168" viewBox="0 0 140 140" style={{position: 'absolute', inset: 0}}>
                <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(28,23,18,0.08)" strokeWidth="8" />
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 60}`}
                  strokeDashoffset={`${2 * Math.PI * 60 * (1 - (target / outOf) * ring)}`}
                  transform="rotate(-90 70 70)"
                />
              </svg>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'baseline', justifyContent: 'center', paddingTop: 52, gap: 6}}>
                <div style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 52, color: theme.accent, lineHeight: 1, letterSpacing: -1}}>
                  {score.toFixed(1)}
                </div>
                <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: theme.inkMute}}>/ {outOf}</div>
              </div>
            </div>
            {beat.prompt ? (
              <div style={{fontFamily: FONT_SANS, fontSize: 24, color: theme.inkSoft, letterSpacing: 1}}>{beat.prompt}</div>
            ) : null}
          </div>
          {(beat.tags ?? []).length ? (
            <div
              style={{
                marginTop: 28,
                width: 760,
                display: 'flex',
                gap: 14,
                opacity: sCard,
                transform: `translateY(${(1 - sCard) * 20}px)`,
              }}
            >
              {(beat.tags ?? []).map((label) => (
                <div
                  key={label}
                  style={{
                    flex: 1,
                    background: theme.card,
                    border: '1px solid rgba(255,255,255,0.7)',
                    borderRadius: 22,
                    padding: '18px 10px',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 26,
                    color: theme.ink,
                    boxShadow: theme.shadowSoft,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </BeatFrame>
  );
};
