import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS, FONT_SERIF} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {sinkStyle, stageStyle} from '../motion';
import {theme} from '../theme';
import type {CompareBeat} from '../types';

const LeftRow: React.FC<{label: string; value: string; delay: number}> = ({label, value, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 14, mass: 0.6, stiffness: 120},
  });
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        padding: '16px 0',
        borderBottom: '1px solid rgba(28,23,18,0.08)',
        opacity: s,
        transform: `translateX(${(1 - s) * -18}px)`,
      }}
    >
      <span style={{fontFamily: FONT_SANS, fontSize: 26, color: theme.inkSoft}}>{label}</span>
      <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 30, color: theme.ink}}>{value}</span>
    </div>
  );
};

export const CompareCard: React.FC<{durationInFrames: number; beat: CompareBeat; fadeOut?: boolean}> = ({
  durationInFrames,
  beat,
  fadeOut = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (delay: number) =>
    spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: {damping: 14, mass: 0.62, stiffness: 110},
    });

  const count = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: {damping: 16, mass: 0.7, stiffness: 80},
  });
  const valueNumber = beat.rightValueNumber ?? 0;
  const displayValue = `${beat.rightValuePrefix ?? ''}${(valueNumber * count).toFixed(valueNumber < 1 ? 2 : 0)}`;
  const mins = Math.max(1, Math.round((beat.rightCountTo ?? 1) * count));
  const rightSub = (beat.rightSub ?? '').replace('{n}', String(mins));
  const badge = enter(32);

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={{...stageStyle, paddingLeft: 52, paddingRight: 52}}>
        {beat.eyebrow ? (
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: theme.inkMute, opacity: enter(0)}}>
            {beat.eyebrow}
          </div>
        ) : null}
        {beat.title ? (
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: 48,
              color: theme.ink,
              opacity: enter(0),
              transform: `translateY(${(1 - enter(0)) * 16}px)`,
            }}
          >
            {beat.title}
          </div>
        ) : null}

        <div style={sinkStyle}>
          <div style={{display: 'flex', gap: 22, alignItems: 'stretch', position: 'relative'}}>
            <div
              style={{
                flex: 1,
                minHeight: 540,
                display: 'flex',
                flexDirection: 'column',
                background: 'rgba(245, 241, 235, 0.92)',
                border: '1px solid rgba(28,23,18,0.08)',
                borderRadius: 28,
                padding: '28px 26px 24px',
                opacity: enter(6),
                transform: `translateX(${(1 - enter(6)) * -48}px)`,
              }}
            >
              <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: theme.inkMute, letterSpacing: 1.5, marginBottom: 8}}>
                {beat.leftTitle}
              </div>
              {(beat.leftRows ?? []).map((row, i) => (
                <LeftRow key={row.label} label={row.label} value={row.value} delay={12 + i * 6} />
              ))}
            </div>

            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 200,
                width: 58,
                height: 58,
                marginLeft: -29,
                borderRadius: '50%',
                background: theme.ink,
                color: '#FFFCF7',
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2,
                boxShadow: theme.shadowSoft,
                opacity: enter(18),
                transform: `scale(${0.6 + 0.4 * enter(18)})`,
              }}
            >
              VS
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 540,
                display: 'flex',
                flexDirection: 'column',
                background: theme.cardSolid,
                border: '1.5px solid rgba(212, 82, 47, 0.28)',
                borderRadius: 28,
                padding: '28px 26px 24px',
                boxShadow: theme.shadow,
                opacity: enter(14),
                transform: `translateX(${(1 - enter(14)) * 48}px)`,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 7, background: theme.accent}} />
              <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: theme.accentDeep, letterSpacing: 1.5, marginBottom: 6}}>
                {beat.rightTitle}
              </div>
              <div style={{marginTop: 18}}>
                {beat.rightEyebrow ? (
                  <div style={{fontFamily: FONT_SANS, fontSize: 24, color: theme.inkSoft}}>{beat.rightEyebrow}</div>
                ) : null}
                <div style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 64, color: theme.accent, letterSpacing: -1, lineHeight: 1.05, marginTop: 4}}>
                  {displayValue}
                </div>
              </div>
              {rightSub ? (
                <div style={{marginTop: 20, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 30, color: theme.ink}}>{rightSub}</div>
              ) : null}
              {beat.badge ? (
                <div
                  style={{
                    marginTop: 18,
                    display: 'inline-block',
                    fontFamily: FONT_SANS,
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#FFFCF7',
                    background: theme.accent,
                    borderRadius: 999,
                    padding: '7px 14px',
                    opacity: badge,
                    transform: `scale(${0.9 + 0.1 * badge})`,
                    alignSelf: 'flex-start',
                  }}
                >
                  {beat.badge}
                </div>
              ) : null}
            </div>
          </div>

          {beat.footer ? (
            <div
              style={{
                background: theme.card,
                border: '1px solid rgba(255,255,255,0.7)',
                borderRadius: 24,
                padding: '22px 28px',
                boxShadow: theme.shadowSoft,
                opacity: badge,
                transform: `translateY(${(1 - badge) * 16}px)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: theme.inkMute}}>
                {beat.footerLabel}
              </div>
              <div style={{flex: 1, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 28, color: theme.ink, textAlign: 'right'}}>
                {beat.footer}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </BeatFrame>
  );
};
