import React from 'react';
import {Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SANS} from '../fonts';
import {BeatFrame} from '../BeatFrame';
import {STAGE} from '../motion';
import {theme} from '../theme';
import type {BrowserBeat, BrowserHighlight} from '../types';

const Highlight: React.FC<{appearAt: number; hideAt: number; box: BrowserHighlight; zoom: number}> = ({
  appearAt,
  hideAt,
  box,
  zoom,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = spring({
    frame: Math.max(0, frame - appearAt),
    fps,
    config: {damping: 16, mass: 0.55, stiffness: 140},
  });
  const hide = interpolate(frame, [hideAt - 7, hideAt], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (frame < appearAt - 1 || hide === 0) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        borderRadius: 14,
        border: '3px solid rgba(212, 82, 47, 0.95)',
        background: 'rgba(243, 215, 160, 0.28)',
        boxShadow: '0 0 0 6px rgba(212, 82, 47, 0.14), 0 10px 28px rgba(212, 82, 47, 0.22)',
        transform: `scale(${0.86 + 0.14 * progress})`,
        opacity: progress * hide,
        transformOrigin: 'center center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          ...(box.labelAt === 'above'
            ? {left: 0, bottom: '100%', marginBottom: 8}
            : {left: '100%', marginLeft: 8, top: -2}),
          transform: `scale(${1 / Math.max(zoom, 0.01)})`,
          transformOrigin: box.labelAt === 'above' ? 'left bottom' : 'left center',
          fontFamily: FONT_SANS,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 1,
          color: '#FFFCF7',
          background: theme.accent,
          borderRadius: 999,
          padding: '6px 14px',
          boxShadow: '0 6px 16px rgba(212, 82, 47, 0.28)',
          whiteSpace: 'nowrap',
        }}
      >
        {box.label}
      </div>
    </div>
  );
};

export const BrowserHighlightCard: React.FC<{durationInFrames: number; beat: BrowserBeat; fadeOut?: boolean}> = ({
  durationInFrames,
  beat,
  fadeOut = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const windowIn = spring({frame, fps, config: {damping: 16, mass: 0.8, stiffness: 90}});
  const ease = Easing.inOut(Easing.cubic);
  const kb = beat.kenBurns;
  const frames = kb?.frames?.length ? kb.frames : [0, durationInFrames];
  const scaleKeys = kb?.scale?.length ? kb.scale : [1.08, 1.16];
  const cxKeys = kb?.cx?.length ? kb.cx : [0.5, 0.5];
  const cyKeys = kb?.cy?.length ? kb.cy : [0.35, 0.42];
  const viewKeys = kb?.viewCY?.length ? kb.viewCY : [0.36, 0.36];
  const kenScale = interpolate(frame, frames, scaleKeys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const targetCX = interpolate(frame, frames, cxKeys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const targetCY = interpolate(frame, frames, cyKeys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const viewCY = interpolate(frame, frames, viewKeys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const VIEW_W = 1080 - 96;
  const VIEW_H = 1388;
  const aspect = beat.imageAspect ?? 1.25;
  const IMG_H = VIEW_W * aspect;
  const kenX = VIEW_W * 0.5 - targetCX * VIEW_W * kenScale;
  const kenY = VIEW_H * viewCY - targetCY * IMG_H * kenScale;
  const captionIn = spring({frame: Math.max(0, frame - 12), fps, config: {damping: 14, mass: 0.6, stiffness: 110}});

  return (
    <BeatFrame durationInFrames={durationInFrames} fadeOut={fadeOut}>
      <div style={{display: 'flex', flexDirection: 'column', height: 1920, paddingBottom: STAGE.paddingBottom, boxSizing: 'border-box', overflow: 'hidden'}}>
        <div
          style={{
            margin: `${STAGE.paddingTop}px 48px 0`,
            borderRadius: 28,
            background: theme.cardSolid,
            boxShadow: theme.shadow,
            border: '1px solid rgba(28, 23, 18, 0.06)',
            overflow: 'hidden',
            transform: `translateY(${(1 - windowIn) * 56}px) scale(${0.95 + 0.05 * windowIn})`,
            opacity: windowIn,
          }}
        >
          <div
            style={{
              height: 62,
              background: 'linear-gradient(180deg, #FBF8F3 0%, #F3EEE6 100%)',
              display: 'flex',
              alignItems: 'center',
              padding: '0 20px',
              gap: 14,
              borderBottom: '1px solid rgba(28, 23, 18, 0.07)',
            }}
          >
            <div style={{display: 'flex', gap: 8, flexShrink: 0}}>
              <div style={{width: 13, height: 13, borderRadius: '50%', background: '#FF5F57'}} />
              <div style={{width: 13, height: 13, borderRadius: '50%', background: '#FEBC2E'}} />
              <div style={{width: 13, height: 13, borderRadius: '50%', background: '#28C840'}} />
            </div>
            <div
              style={{
                flex: 1,
                height: 34,
                borderRadius: 10,
                background: '#fff',
                border: '1px solid rgba(28, 23, 18, 0.08)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 14px',
                fontFamily: FONT_SANS,
                fontSize: 20,
                color: theme.inkSoft,
              }}
            >
              <span style={{marginRight: 8, fontSize: 14, opacity: 0.7}}>HTTPS</span>
              {beat.address ?? ''}
            </div>
          </div>
          <div style={{height: 1388, overflow: 'hidden', position: 'relative', background: '#F6F8FA'}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                transform: `translate(${kenX}px, ${kenY}px) scale(${kenScale})`,
                transformOrigin: '0 0',
              }}
            >
              <div style={{position: 'relative', width: '100%'}}>
                {beat.image ? (
                  <Img src={staticFile(beat.image)} style={{width: '100%', height: 'auto', display: 'block'}} />
                ) : (
                  <div style={{height: IMG_H, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.inkMute, fontFamily: FONT_SANS, fontSize: 28}}>
                    Run scripts/capture_web.mjs to add a screenshot
                  </div>
                )}
                {(beat.highlights ?? []).map((h) => (
                  <Highlight key={h.label} appearAt={h.fromFrame} hideAt={h.toFrame} box={h} zoom={kenScale} />
                ))}
              </div>
            </div>
          </div>
        </div>
        {beat.caption ? (
          <div style={{marginTop: 18, display: 'flex', justifyContent: 'center', opacity: captionIn, transform: `translateY(${(1 - captionIn) * 12}px)`}}>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 26,
                color: theme.ink,
                background: 'rgba(255, 252, 247, 0.92)',
                border: '1px solid rgba(28, 23, 18, 0.08)',
                borderRadius: 999,
                padding: '12px 22px',
                boxShadow: theme.shadowSoft,
              }}
            >
              {beat.caption}
            </div>
          </div>
        ) : null}
      </div>
    </BeatFrame>
  );
};
