'use client';

import { useEffect } from 'react';
import { useGraveyardStore } from '@/store/graveyard';
import LandingScreen from './LandingScreen';
import GraveyardScene from './GraveyardScene';
import LoadingScreen from './LoadingScreen';
import ErrorScreen from './ErrorScreen';
import RepoPanel from './RepoPanel';

export default function GraveyardApp() {
  const { phase, isGlitching } = useGraveyardStore();

  // Global glitch on init
  useEffect(() => {
    const store = useGraveyardStore.getState();
    setTimeout(() => store.triggerGlitch(), 800);
  }, []);

  return (
    <div className={`w-full h-screen relative overflow-hidden ${isGlitching ? 'glitch' : ''}`}>
      {/* CRT effects */}
      <div className="crt-overlay" />
      <div className="scanline" />

      {phase === 'landing' && <LandingScreen />}
      {phase === 'loading' && <LoadingScreen />}
      {phase === 'error'   && <ErrorScreen />}
      {phase === 'graveyard' && (
        <>
          <GraveyardScene />
          <RepoPanel />
        </>
      )}
    </div>
  );
}
