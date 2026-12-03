import {useEffect, useState} from 'react';
import {loadFont} from '@remotion/fonts';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

const FONT_SPECS = [
  {family: 'Noto Sans SC', url: 'fonts/NotoSansSC-Regular.otf', weight: '400'},
  {family: 'Noto Sans SC', url: 'fonts/NotoSansSC-Bold.otf', weight: '700'},
  {family: 'Noto Serif SC', url: 'fonts/NotoSerifSC-Regular.otf', weight: '400'},
  {family: 'Noto Serif SC', url: 'fonts/NotoSerifSC-Bold.otf', weight: '700'},
] as const;

export const FONT_SANS = 'Noto Sans SC';
export const FONT_SERIF = 'Noto Serif SC';

export const useWaitForFonts = () => {
  const [handle] = useState(() => delayRender('load-cjk-fonts'));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all(
      FONT_SPECS.map((spec) =>
        loadFont({
          family: spec.family,
          url: staticFile(spec.url),
          weight: spec.weight,
          style: 'normal',
          display: 'block',
          format: 'opentype',
        }),
      ),
    )
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((err) => {
        cancelRender(
          new Error(
            `Failed to load CJK fonts from public/fonts. Install Noto Sans SC / Noto Serif SC (SIL OFL 1.1) and copy Regular/Bold there. Original error: ${String(err)}`,
          ),
        );
      });
  }, [handle]);

  return ready;
};
