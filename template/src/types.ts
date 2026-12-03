export type ScriptToken = {clause: number; text: string};

export type HookBeat = {
  type: 'hook';
  label?: string;
  eyebrow?: string;
  titleLines?: string[];
  highlight?: string;
  pills?: string[];
  previewLabel?: string;
  previewSteps?: string[];
  stats?: {k: string; v: string}[];
};

export type CompareBeat = {
  type: 'compare';
  label?: string;
  eyebrow?: string;
  title?: string;
  leftTitle?: string;
  leftRows?: {label: string; value: string}[];
  rightTitle?: string;
  rightEyebrow?: string;
  rightValuePrefix?: string;
  rightValueNumber?: number;
  rightSub?: string;
  rightCountTo?: number;
  badge?: string;
  footerLabel?: string;
  footer?: string;
};

export type BrowserHighlight = {
  fromFrame: number;
  toFrame: number;
  left: string;
  top: string;
  width: string;
  height: string;
  label: string;
  labelAt?: 'right' | 'above';
};

export type BrowserBeat = {
  type: 'browser';
  label?: string;
  image?: string;
  address?: string;
  caption?: string;
  imageAspect?: number;
  highlights?: BrowserHighlight[];
  kenBurns?: {
    frames: number[];
    scale: number[];
    cx: number[];
    cy: number[];
    viewCY: number[];
  };
};

export type PointsBeat = {
  type: 'points';
  label?: string;
  eyebrow?: string;
  title?: string;
  items?: {no: string; title: string; desc: string}[];
  footer?: string;
};

export type WaveformBeat = {
  type: 'waveform';
  label?: string;
  eyebrow?: string;
  title?: string;
  badges?: {k: string; v: string}[];
  footer?: string;
};

export type CloseBeat = {
  type: 'close';
  label?: string;
  eyebrow?: string;
  title?: string;
  highlight?: string;
  score?: number;
  scoreOutOf?: number;
  prompt?: string;
  tags?: string[];
};

export type ScriptBeat = (
  | HookBeat
  | CompareBeat
  | BrowserBeat
  | PointsBeat
  | CloseBeat
  | WaveformBeat
) & {
  id?: number;
  narration?: string;
  tokens?: ScriptToken[];
};

export type VideoScript = {
  fps: number;
  kicker?: string;
  leadInSeconds?: number;
  gapSeconds?: number;
  tailOutSeconds?: number;
  voice?: {model?: string; voiceId?: string; speed?: number; pitch?: number};
  beats: ScriptBeat[];
};

export type TimingBeat = {
  index: number;
  type?: string;
  label?: string;
  start: number;
  end: number;
  duration?: number;
};

export type TimingWord = {
  text: string;
  start: number;
  end: number;
  beat: number;
  clause: number;
};

export type Timings = {
  fps: number;
  durationInFrames: number;
  durationSeconds?: number;
  beats: TimingBeat[];
  words: TimingWord[];
};
