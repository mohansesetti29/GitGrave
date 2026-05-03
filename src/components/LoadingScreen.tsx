'use client';

import { useEffect, useState } from 'react';
import { useGraveyardStore } from '@/store/graveyard';

const MESSAGES = [
  'Consulting the dead...',
  'Digging through commit history...',
  'Counting the forgotten...',
  'Erecting tombstones...',
  'Summoning the abandoned...',
  'Reading epitaphs...',
  'Preparing the burial ground...',
];

export default function LoadingScreen() {
  const username = useGraveyardStore((s) => s.username);
  const [msgIdx, setMsgIdx] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMsgIdx((i) => (i + 1) % MESSAGES.length);
    }, 900);
    const dotTimer = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 300);
    return () => { clearInterval(msgTimer); clearInterval(dotTimer); };
  }, []);

  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center"
      style={{ background: '#000' }}
    >
      <div className="text-center">
        {/* Animated cross */}
        <div className="relative mx-auto mb-10" style={{ width: 60, height: 80 }}>
          <div
            className="absolute left-1/2"
            style={{
              transform: 'translateX(-50%)',
              width: 4,
              height: 80,
              background: 'linear-gradient(to bottom, #00ff41, #004010)',
              boxShadow: '0 0 10px #00ff41',
              animation: 'flicker 2s infinite',
            }}
          />
          <div
            className="absolute top-1/4 left-1/2"
            style={{
              transform: 'translate(-50%, -50%)',
              width: 40,
              height: 4,
              background: 'linear-gradient(to right, #004010, #00ff41, #004010)',
              boxShadow: '0 0 10px #00ff41',
              animation: 'flicker 2s infinite',
            }}
          />
        </div>

        <div
          className="font-mono mb-2"
          style={{ color: '#00ff41', fontSize: '0.7rem', letterSpacing: '0.4em' }}
        >
          SEARCHING FOR THE DEAD
        </div>
        <div
          className="font-gothic mb-6"
          style={{ color: '#888', fontSize: '1.5rem' }}
        >
          @{username}
        </div>

        <div
          className="font-mono"
          style={{ color: '#005020', fontSize: '0.75rem', letterSpacing: '0.15em', minHeight: 20 }}
        >
          {MESSAGES[msgIdx]}{dots}
        </div>

        {/* Progress bar */}
        <div
          className="mt-8 mx-auto overflow-hidden"
          style={{
            width: 200,
            height: 1,
            background: '#0a200a',
          }}
        >
          <div
            style={{
              height: '100%',
              background: '#00ff41',
              boxShadow: '0 0 8px #00ff41',
              animation: 'loadBar 2s ease-in-out infinite',
            }}
          />
        </div>
      </div>

      <style jsx>{`
        @keyframes loadBar {
          0%   { width: 0%; margin-left: 0; }
          50%  { width: 100%; margin-left: 0; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
