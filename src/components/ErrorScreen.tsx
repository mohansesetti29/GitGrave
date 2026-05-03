'use client';

import { useGraveyardStore } from '@/store/graveyard';

export default function ErrorScreen() {
  const { error, setPhase, setRepos, setError } = useGraveyardStore();

  const reset = () => {
    setRepos([]);
    setError(null);
    setPhase('landing');
  };

  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center"
      style={{ background: '#000' }}
    >
      <div className="text-center panel-enter">
        <div
          className="font-gothic mb-4"
          style={{ fontSize: '4rem', color: '#8b0000', textShadow: '0 0 20px #8b0000' }}
        >
          ✝ Error ✝
        </div>
        <div
          className="font-mono mb-8 max-w-sm"
          style={{ color: '#666', fontSize: '0.85rem', lineHeight: 1.6 }}
        >
          {error || 'Something died unexpectedly.'}
        </div>
        <button
          onClick={reset}
          className="font-mono text-xs uppercase tracking-widest"
          style={{
            color: '#00ff41',
            border: '1px solid #00ff4140',
            background: 'transparent',
            padding: '10px 28px',
            cursor: 'crosshair',
            letterSpacing: '0.3em',
          }}
        >
          Return to the living
        </button>
      </div>
    </div>
  );
}
