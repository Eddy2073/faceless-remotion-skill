import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Background} from './Background';
import {ChapterBar} from './ChapterBar';
import {CROSSFADE} from './motion';
import {useWaitForFonts} from './fonts';
import {Subtitles} from './Subtitles';
import {MagazineHookCard} from './components/MagazineHookCard';
import {CompareCard} from './components/CompareCard';
import {BrowserHighlightCard} from './components/BrowserHighlightCard';
import {PointsCard} from './components/PointsCard';
import {WaveformCard} from './components/WaveformCard';
import {ClosingCard} from './components/ClosingCard';
import script from '../examples/sample-script.json';
import timings from './data/timings.json';
import type {
  BrowserBeat,
  CloseBeat,
  CompareBeat,
  HookBeat,
  PointsBeat,
  ScriptBeat,
  TimingWord,
  VideoScript,
  WaveformBeat,
} from './types';

const videoScript = script as VideoScript;
const words = (timings.words ?? []) as TimingWord[];

/**
 * Sequence overlap must equal CROSSFADE exactly (1:1), not 2x.
 * A 2x overlap leaves a stretch of double-exposed layouts and looks like flicker.
 * The last beat keeps fadeOut={false} so the ending never fades to an empty paper.
 */
const windows = timings.beats.map((beat: {start: number; index: number}, i: number) => {
  const from = i === 0 ? 0 : Math.max(0, Math.round(beat.start * timings.fps) - CROSSFADE);
  const to =
    i === timings.beats.length - 1
      ? timings.durationInFrames
      : Math.round(timings.beats[i + 1].start * timings.fps);
  return {from, duration: to - from, index: beat.index, scriptBeat: videoScript.beats[i]};
});

const renderBeat = (beat: ScriptBeat, durationInFrames: number, isLast: boolean, beatStart: number) => {
  const fadeOut = !isLast;
  switch (beat.type) {
    case 'hook':
      return <MagazineHookCard durationInFrames={durationInFrames} beat={beat as HookBeat} fadeOut={fadeOut} />;
    case 'compare':
      return <CompareCard durationInFrames={durationInFrames} beat={beat as CompareBeat} fadeOut={fadeOut} />;
    case 'browser':
      return <BrowserHighlightCard durationInFrames={durationInFrames} beat={beat as BrowserBeat} fadeOut={fadeOut} />;
    case 'points':
      return <PointsCard durationInFrames={durationInFrames} beat={beat as PointsBeat} fadeOut={fadeOut} />;
    case 'waveform':
      return (
        <WaveformCard
          durationInFrames={durationInFrames}
          beat={beat as WaveformBeat}
          beatStart={beatStart}
          words={words}
          fadeOut={fadeOut}
        />
      );
    case 'close':
      return <ClosingCard durationInFrames={durationInFrames} beat={beat as CloseBeat} fadeOut={false} />;
    default:
      return null;
  }
};

export const FacelessVideo: React.FC = () => {
  const fontsReady = useWaitForFonts();
  if (!fontsReady) {
    return <AbsoluteFill style={{backgroundColor: '#F3EEE4'}} />;
  }

  return (
    <AbsoluteFill>
      <Background />
      {windows.map((win, i) => (
        <Sequence
          key={win.index ?? i}
          from={win.from}
          durationInFrames={win.duration}
          name={`Beat ${win.index} ${win.scriptBeat?.label ?? win.scriptBeat?.type ?? ''}`}
        >
          {win.scriptBeat
            ? renderBeat(win.scriptBeat, win.duration, i === windows.length - 1, timings.beats[i]?.start ?? 0)
            : null}
        </Sequence>
      ))}
      <ChapterBar />
      <Subtitles />
      <Audio src={staticFile('narration.mp3')} />
    </AbsoluteFill>
  );
};

export const DURATION_IN_FRAMES = timings.durationInFrames;
export const FPS = timings.fps;
