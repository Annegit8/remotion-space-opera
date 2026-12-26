import React from 'react';
import { Composition } from 'remotion';
import { SpaceOpera } from './SpaceOpera';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => {
  const fps = 30;
  return React.createElement(Composition, {
    id: 'SpaceOpera',
    component: SpaceOpera,
    durationInFrames: Math.max(330, timeline.durationSec * fps),
    fps,
    width: 1080,
    height: 1920,
  });
};
