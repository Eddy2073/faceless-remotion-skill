import React from 'react';
import {AbsoluteFill} from 'remotion';
import {theme} from './theme';

// Paper grain is a tiled SVG data URI. Do NOT use mixBlendMode: 'multiply'
// here, and never put transform/filter on this root AbsoluteFill — Chrome's
// compositor can produce a vertical ~512px ghost and end-of-clip flicker.
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>\")";

export const Background: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.paper,
        backgroundImage: [
          'radial-gradient(ellipse 820px 640px at 8% -4%, rgba(232, 140, 110, 0.30), transparent 62%)',
          'radial-gradient(ellipse 740px 700px at 110% 18%, rgba(214, 176, 118, 0.26), transparent 58%)',
          'radial-gradient(ellipse 900px 640px at 40% 110%, rgba(80, 130, 118, 0.16), transparent 58%)',
        ].join(', '),
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          backgroundSize: '180px 180px',
          opacity: 0.045,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
