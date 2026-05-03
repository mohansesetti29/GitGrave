'use client';

import { useState, useEffect } from 'react';
import { useGraveyardStore } from '@/store/graveyard';
import { fetchDeadRepos } from '@/lib/github';

export default function LandingScreen() {
  const { setPhase, setUsername, setRepos, setError, triggerGlitch } = useGraveyardStore();
  const [input, setInput] = useState('');
  const [visible, setVisible] = useState(false);
  const [typedTitle, setTypedTitle] = useState('');

  const fullTitle = 'GitHub Graveyard';

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    let i = 0;
    const interval = setInterval(() => {
      setTypedTitle(fullTitle.slice(0, i + 1));
      i++;
      if (i >= fullTitle.length) clearInterval(interval);
    }, 80);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    triggerGlitch();
    setUsername(input.trim());
    setPhase('loading');

    try {
      const repos = await fetchDeadRepos(input.trim());
      setRepos(repos);
      triggerGlitch();
      setTimeout(() => setPhase('graveyard'), 300);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setPhase('error');
    }
  };

  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center relative"
      style={{
        background: 'radial-gradient(ellipse at 50% 80%, #0a1a0a 0%, #000 70%)',
      }}
    >
      {/* Stars */}
      <StarField />

      {/* Moon */}
      <div
        className="absolute top-16 right-24 rounded-full"
        style={{
          width: 80,
          height: 80,
          background: 'radial-gradient(circle at 35% 35%, #e8e8d0, #c8c8a0 60%, #a0a080)',
          boxShadow: '0 0 40px rgba(220,220,160,0.3), 0 0 80px rgba(220,220,160,0.1)',
        }}
      />

      {/* Ground silhouette */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: '35%',
          background: 'linear-gradient(to top, #050f05 0%, #0a1a0a 40%, transparent 100%)',
        }}
      />

      {/* Tombstone silhouettes */}
      <TombstoneSilhouettes />

      {/* Content */}
      <div
        className="relative z-10 text-center"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 1s ease',
        }}
      >
        <div
          className="font-gothic mb-2"
          style={{
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            color: '#d4d4c0',
            textShadow: '0 0 30px rgba(200,220,180,0.15)',
            letterSpacing: '0.05em',
          }}
        >
          {typedTitle}
          <span
            style={{
              borderRight: '3px solid #00ff41',
              animation: 'flicker 1s infinite',
              marginLeft: 4,
            }}
          />
        </div>

        <p
          className="font-serif italic mb-12"
          style={{
            color: '#666',
            fontSize: '1.1rem',
            letterSpacing: '0.2em',
          }}
        >
          Here lie the repositories that were once loved.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col items-center gap-4">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="enter a github username..."
              className="font-mono text-center outline-none bg-transparent text-green-400 placeholder-green-900"
              style={{
                border: 'none',
                borderBottom: '1px solid #00ff4140',
                padding: '12px 20px',
                fontSize: '1rem',
                width: 320,
                letterSpacing: '0.1em',
                transition: 'border-color 0.3s',
              }}
              onFocus={(e) => {
                (e.target as HTMLInputElement).style.borderBottomColor = '#00ff41';
              }}
              onBlur={(e) => {
                (e.target as HTMLInputElement).style.borderBottomColor = '#00ff4140';
              }}
            />
          </div>

          <button
            type="submit"
            disabled={!input.trim()}
            className="font-mono text-xs tracking-widest uppercase transition-all duration-300"
            style={{
              color: '#00ff41',
              background: 'transparent',
              border: '1px solid #00ff4140',
              padding: '10px 32px',
              letterSpacing: '0.3em',
              cursor: input.trim() ? 'crosshair' : 'not-allowed',
              opacity: input.trim() ? 1 : 0.4,
            }}
            onMouseEnter={(e) => {
              if (input.trim()) {
                (e.target as HTMLButtonElement).style.borderColor = '#00ff41';
                (e.target as HTMLButtonElement).style.boxShadow = '0 0 20px rgba(0,255,65,0.2)';
              }
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.borderColor = '#00ff4140';
              (e.target as HTMLButtonElement).style.boxShadow = 'none';
            }}
          >
            Enter the Graveyard
          </button>
        </form>

        <p
          className="font-mono mt-12"
          style={{ color: '#333', fontSize: '0.65rem', letterSpacing: '0.2em' }}
        >
          REPOS INACTIVE FOR 90+ DAYS • R.I.P.
        </p>
      </div>
    </div>
  );
}

function StarField() {
  const stars = Array.from({ length: 120 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 60,
    size: Math.random() * 1.5 + 0.3,
    opacity: Math.random() * 0.6 + 0.1,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            background: '#fff',
            opacity: s.opacity,
          }}
        />
      ))}
    </div>
  );
}

function TombstoneSilhouettes() {
  const stones = [
    { left: '5%',  bottom: '22%', w: 30, h: 45 },
    { left: '12%', bottom: '20%', w: 25, h: 38 },
    { left: '20%', bottom: '24%', w: 35, h: 55 },
    { left: '30%', bottom: '21%', w: 22, h: 35 },
    { left: '70%', bottom: '23%', w: 28, h: 42 },
    { left: '78%', bottom: '20%', w: 32, h: 50 },
    { left: '86%', bottom: '22%', w: 26, h: 40 },
    { left: '93%', bottom: '21%', w: 22, h: 33 },
  ];

  return (
    <>
      {stones.map((s, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: s.left,
            bottom: s.bottom,
            width: s.w,
            height: s.h,
            background: '#0a1a0a',
            borderRadius: '50% 50% 0 0 / 30% 30% 0 0',
            opacity: 0.8,
          }}
        />
      ))}
    </>
  );
}
