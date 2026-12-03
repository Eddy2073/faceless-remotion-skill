import React from 'react';
import {Composition} from 'remotion';
import {DURATION_IN_FRAMES, FPS, FacelessVideo} from './FacelessVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="FacelessVideo"
      component={FacelessVideo}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
