import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS, FONT_SERIF} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {sinkStyle, stageStyle} from '../motion';
import {theme} from '../theme';
import type {TimingWord, WaveformBeat} from '../types';

const buildBgmPath = (frame: number, speaking: boolean) => {
  const pts: string[] = [];
  for (let x = 0; x <= 920; x += 20) {
    const phase = x / 920 + frame * 0.008;
    const env = speaking ? 0.35 : 0.85;
    const y = 48 - Math.sin(phase * Math.PI * 2) * 8 * env - (speaking ? 16 : 0);
    pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return pts.join(' ');
};

const buildVoicePath = (frame: number, speaking: boolean) => {
  const pts: string[] = [];
  for (let x = 0; x <= 920; x += 20) {
    const phase = x / 160 + frame * 0.18;
    const amp = speaking ? 18 : 4;
    const y = 40 - Math.abs(Math.sin(phase)) * amp;
    pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return pts.join(' ');
};

export const WaveformCard: React.FC<{
  durationInFrames: number;
  beat: WaveformBeat;
  beatStart: number;
  words: TimingWord[];
  fadeOut?: boolean;
}> = ({durationInFrames, beat, beatStart, words, fadeOut = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const titleIn = spring({frame, fps, config: {damping: 14, mass: 0.65, stiffness: 110}});
  const t = frame / fps;
  const absT = beatStart + t;
  const speaking = words.some((w) => absT >= w.start && absT < w.end + 0.08);
  const bgmLevel = speaking ? 0.32 : 1;

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={stageStyle}>
        {beat.eyebrow ? (
          <div style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: theme.inkMute, opacity: titleIn}}>
            {beat.eyebrow}
          </div>
        ) : null}
        {beat.title ? (
          <div style={{marginTop: 10, fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 50, color: theme.ink, opacity: titleIn}}>
            {beat.title}
          </div>
        ) : null}

        <div style={sinkStyle}>
          <div style={{background: theme.cardSolid, borderRadius: 28, border: '1px solid rgba(28,23,18,0.08)', boxShadow: theme.shadowSoft, padding: '28px 28px 24px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 16}}>
              <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: theme.ink}}>波形均衡器</span>
              <span style={{fontFamily: FONT_SANS, fontWeight: 700, fontSize: 20, color: speaking ? theme.accent : theme.pine}}>
                {speaking ? 'VOICE ON  ·  BGM 下压' : 'PAUSE  ·  BGM 回抬'}
              </span>
            </div>
            <div style={{display: 'flex', alignItems: 'flex-end', height: 220, gap: 6}}>
              {Array.from({length: 26}).map((_, i) => {
                const wave =
                  0.22 +
                  0.78 * Math.abs(Math.sin(frame * (speaking ? 0.33 : 0.16) + i * 0.55) * Math.cos(frame * 0.11 + i * 0.2));
                const h = (speaking ? 0.55 + 0.45 * wave : 0.22 + 0.28 * wave) * 220;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: Math.max(8, h),
                      borderRadius: 8,
                      background: i % 5 === 0 ? theme.accent : `linear-gradient(180deg, ${theme.gold} 0%, ${theme.accent} 140%)`,
                      opacity: 0.85 + 0.15 * wave,
                    }}
                  />
                );
              })}
            </div>
            <div style={{marginTop: 26}}>
              <div style={{fontFamily: FONT_SANS, fontSize: 20, color: theme.inkSoft, marginBottom: 8}}>Ducking 曲线示意</div>
              <div style={{height: 74, position: 'relative'}}>
                <svg viewBox="0 0 920 74" width="100%" height="74">
                  <path d={buildBgmPath(frame, speaking)} fill="none" stroke={theme.pine} strokeWidth="3.5" strokeLinecap="round" />
                  <path d={buildVoicePath(frame, speaking)} fill="none" stroke={theme.accent} strokeWidth="3.5" strokeLinecap="round" />
                </svg>
                <div style={{position: 'absolute', right: 0, top: 0, fontFamily: FONT_SANS, fontSize: 16, color: theme.inkMute}}>
                  BGM {Math.round(bgmLevel * 100)}%
                </div>
              </div>
            </div>
          </div>

          <div style={{display: 'flex', gap: 14}}>
            {(beat.badges ?? []).map((b, i) => {
              const s = spring({frame: Math.max(0, frame - (16 + i * 8)), fps, config: {damping: 13, mass: 0.55, stiffness: 130}});
              return (
                <div
                  key={b.k}
                  style={{
                    flex: 1,
                    background: theme.card,
                    border: '1px solid rgba(255,255,255,0.7)',
                    borderRadius: 22,
                    padding: '16px 14px 14px',
                    textAlign: 'center',
                    opacity: s,
                    transform: `translateY(${(1 - s) * 24}px)`,
                  }}
                >
                  <div style={{fontFamily: FONT_SERIF, fontWeight: 700, fontSize: 26, color: theme.accent}}>{b.k}</div>
                  <div style={{marginTop: 4, fontFamily: FONT_SANS, fontWeight: 700, fontSize: 22, color: theme.ink}}>{b.v}</div>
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
                fontSize: 26,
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
