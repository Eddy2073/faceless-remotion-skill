import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS, FONT_SERIF} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {sinkStyle, stageStyle} from '../motion';
import {theme} from '../theme';
import type {PointsBeat} from '../types';

const Icon: React.FC<{index: number}> = ({index}) => {
  const common = {width: 36, height: 36, display: 'block'} as const;
  if (index === 0) {
    return (
      <svg viewBox="0 0 36 36" style={common}>
        <rect x="4" y="6" width="28" height="6" rx="2" fill={theme.accent} />
        <rect x="4" y="16" width="20" height="4" rx="2" fill={theme.gold} />
        <rect x="4" y="24" width="24" height="4" rx="2" fill="rgba(28,23,18,0.2)" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 36 36" style={common}>
        <path d="M4 26 C10 26, 12 8, 20 8 S28 24, 32 10" fill="none" stroke={theme.accent} strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="10" r="3.2" fill={theme.gold} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" style={common}>
      <rect x="3" y="10" width="30" height="16" rx="8" fill={theme.ink} />
      <rect x="8" y="14" width="12" height="8" rx="4" fill={theme.goldSoft} />
    </svg>
  );
};

export const PointsCard: React.FC<{durationInFrames: number; beat: PointsBeat; fadeOut?: boolean}> = ({
  durationInFrames,
  beat,
  fadeOut = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const titleIn = spring({frame, fps, config: {damping: 14, mass: 0.65, stiffness: 110}});

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={stageStyle}>
        {beat.eyebrow ? (
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: theme.inkMute, opacity: titleIn}}>
            {beat.eyebrow}
          </div>
        ) : null}
        {beat.title ? (
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 52,
              lineHeight: 1.2,
              color: theme.ink,
              opacity: titleIn,
              transform: `translateY(${(1 - titleIn) * 18}px)`,
            }}
          >
            {beat.title}
          </div>
        ) : null}
        <div style={sinkStyle}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
            {(beat.items ?? []).map((item, i) => {
              const s = spring({
                frame: Math.max(0, frame - (10 + i * 8)),
                fps,
                config: {damping: 13, mass: 0.6, stiffness: 120},
              });
              return (
                <div
                  key={item.no}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 22,
                    background: theme.card,
                    border: '1px solid rgba(255,255,255,0.7)',
                    borderRadius: 26,
                    padding: '30px 30px',
                    boxShadow: theme.shadowSoft,
                    opacity: s,
                    transform: `translateY(${(1 - s) * 50}px) translateX(${(1 - s) * (i % 2 === 0 ? -16 : 16)}px) scale(${0.95 + 0.05 * s})`,
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 18,
                      background: 'rgba(212, 82, 47, 0.10)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon index={i} />
                  </div>
                  <div style={{flex: 1, minWidth: 0}}>
                    <div style={{display: 'flex', alignItems: 'baseline', gap: 12}}>
                      <span style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 26, color: theme.accent}}>{item.no}</span>
                      <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 36, color: theme.ink, letterSpacing: -0.3}}>{item.title}</span>
                    </div>
                    <div style={{marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: theme.inkSoft, lineHeight: 1.4}}>{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {beat.footer ? (
            <div
              style={{
                background: theme.card,
                border: '1px solid rgba(255,255,255,0.7)',
                borderRadius: 24,
                padding: '22px 28px',
                boxShadow: theme.shadowSoft,
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 28,
                color: theme.ink,
                textAlign: 'center',
              }}
            >
              {beat.footer}
            </div>
          ) : null}
        </div>
      </div>
    </BeatFrame>
  );
};
