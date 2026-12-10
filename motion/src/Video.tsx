import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Grain } from './kit';
import { IntroScenes } from './scenes/Intro';
import { OfferScenes } from './scenes/Offer';

// Vidéo de présentation de la landing /mvp : voix off (ElevenLabs, voix « Gabriel »), scènes calées au mot près.
export const MvpExplainer: React.FC = () => (
  <AbsoluteFill style={{ background: '#F4F4F5' }}>
    <IntroScenes />
    <OfferScenes />
    <Grain />
    <Audio src={staticFile('voiceover-v2.mp3')} />
  </AbsoluteFill>
);
