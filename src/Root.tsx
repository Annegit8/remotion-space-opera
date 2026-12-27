import React from 'react';
import { Composition } from 'remotion';
import { SpaceOpera } from './SpaceOpera';
import { ToolReview } from './ToolReview';
import { HybridPromo } from './HybridPromo';
import timeline from './timeline.json';
import promo from './promo-timeline.json';

export const RemotionRoot: React.FC = () => {
  const fps = 30;
  return React.createElement(
    React.Fragment,
    null,
    React.createElement(Composition, {
      id: 'SpaceOpera',
      component: SpaceOpera,
      durationInFrames: Math.max(330, timeline.durationSec * fps),
      fps,
      width: 1080,
      height: 1920,
    }),
    React.createElement(Composition, {
      id: 'ToolReview',
      component: ToolReview,
      durationInFrames: Math.max(360, promo.durationSec * fps),
      fps,
      width: 1080,
      height: 1920,
    }),
    React.createElement(Composition, {
      id: 'HybridPromo',
      component: HybridPromo,
      defaultProps: { bgType: 'none', bgFile: 'bg.mp4' },
      durationInFrames: Math.max(360, promo.durationSec * fps),
      fps,
      width: 1080,
      height: 1920,
    })
  );
};
