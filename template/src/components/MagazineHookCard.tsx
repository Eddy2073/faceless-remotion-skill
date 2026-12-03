import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS, FONT_SERIF} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {sinkStyle, stageStyle} from '../motion';
import {theme} from '../theme';
import type {HookBeat} from '../types';

export const MagazineHookCard: React.FC<{durationInFrames: number; beat: HookBeat; fadeOut?: boolean}> = ({
  durationInFrames,
  beat,
  fadeOut = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (delay: number, stiffness = 110) =>
    spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: {damping: 14, mass: 0.62, stiffness},
    });

  const lines = beat.titleLines ?? [];
  const pills = beat.pills ?? [];
  const stats = beat.stats ?? [];
  const steps = beat.previewSteps ?? [];

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={stageStyle}>
        {beat.eyebrow ? (
          <div
            style={{
              fontFamily: FONT_SANS,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 3.2,
              color: theme.inkMute,
              opacity: enter(0),
              transform: `translateY(${(1 - enter(0)) * 16}px)`,
            }}
          >
            {beat.eyebrow}
          </div>
        ) : null}

        {lines.map((line, i) => {
          const s = enter(4 + i * 7);
          const isLead = i === 0;
          return (
            <div
              key={`${i}-${line}`}
              style={{
                marginTop: isLead ? 36 : 22,
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: isLead ? 86 : 54,
                lineHeight: isLead ? 1.16 : 1.28,
                color: theme.ink,
                letterSpacing: isLead ? -1 : 0,
                opacity: s,
                transform: `translateY(${(1 - s) * (isLead ? 40 : 32)}px)`,
              }}
            >
              {line}
            </div>
          );
        })}

        {beat.highlight ? (
          <div
            style={{
              marginTop: 8,
              display: 'inline-block',
              position: 'relative',
              opacity: enter(18),
              transform: `translateY(${(1 - enter(18)) * 28}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -8,
                right: -8,
                bottom: 6,
                height: 22,
                background: theme.gold,
                borderRadius: 7,
                transform: `scaleX(${enter(24, 80)})`,
                transformOrigin: 'left center',
              }}
            />
            <span
              style={{
                position: 'relative',
                fontFamily: FONT_SERIF,
                fontWeight: 700,
                fontSize: 54,
                lineHeight: 1.3,
                color: theme.ink,
              }}
            >
              {beat.highlight}
            </span>
          </div>
        ) : null}

        <div style={sinkStyle}>
          {pills.length ? (
            <div style={{display: 'flex', gap: 18}}>
              {pills.map((label, i) => {
                const s = enter(28 + i * 7, 130);
                return (
                  <div
                    key={label}
                    style={{
                      flex: 1,
                      background: theme.card,
                      border: '1px solid rgba(255,255,255,0.7)',
                      borderRadius: 24,
                      padding: '28px 10px 26px',
                      textAlign: 'center',
                      boxShadow: theme.shadowSoft,
                      opacity: s,
                      transform: `translateY(${(1 - s) * 36}px) scale(${0.94 + 0.06 * s})`,
                    }}
                  >
                    <div style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 28, color: theme.accent, marginBottom: 8}}>
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 36, color: theme.ink}}>{label}</div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {steps.length ? (
            <div
              style={{
                background: 'rgba(255, 252, 247, 0.78)',
                border: '1px solid rgba(28,23,18,0.08)',
                borderRadius: 24,
                padding: '22px 26px 20px',
                boxShadow: theme.shadowSoft,
                opacity: enter(48),
                transform: `translateY(${(1 - enter(48)) * 24}px)`,
              }}
            >
              {beat.previewLabel ? (
                <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, letterSpacing: 2.4, color: theme.inkMute, marginBottom: 16}}>
                  {beat.previewLabel}
                </div>
              ) : null}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8}}>
                {steps.map((label, i) => (
                  <React.Fragment key={label}>
                    <div style={{flex: 1, textAlign: 'center'}}>
                      <div style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 20, color: theme.accent, marginBottom: 4}}>
                        {String(i + 2).padStart(2, '0')}
                      </div>
                      <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: theme.ink}}>{label}</div>
                    </div>
                    {i < steps.length - 1 ? (
                      <div style={{color: theme.inkMute, fontSize: 24, flexShrink: 0, opacity: 0.5}}>{'→'}</div>
                    ) : null}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ) : null}

          {stats.length ? (
            <div style={{display: 'flex', gap: 12, opacity: enter(56), transform: `translateY(${(1 - enter(56)) * 18}px)`}}>
              {stats.map((m) => (
                <div
                  key={m.k}
                  style={{
                    flex: 1,
                    background: theme.card,
                    border: '1px solid rgba(255,255,255,0.7)',
                    borderRadius: 22,
                    padding: '16px 10px 14px',
                    textAlign: 'center',
                    boxShadow: theme.shadowSoft,
                  }}
                >
                  <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 18, letterSpacing: 1.2, color: theme.inkMute}}>{m.k}</div>
                  <div style={{marginTop: 4, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 26, color: theme.ink}}>{m.v}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </BeatFrame>
  );
};
