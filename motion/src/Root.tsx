import React from 'react';
import { Composition } from 'remotion';
import { MvpExplainer } from './Video';
import { FPS } from './theme';
import { TOTAL } from './kit';

export const Root: React.FC = () => (
  <Composition id="MvpExplainer" component={MvpExplainer} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={1920} height={1080} />
);
