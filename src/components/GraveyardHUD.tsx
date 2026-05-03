'use client';

import { useGraveyardStore } from '@/store/graveyard';
import { fetchDeadRepos } from '@/lib/github';

export default function GraveyardHUD() {
  const { repos, username, setPhase, setRepos, setError, setSelectedRepo, triggerGlitch } = useGraveyardStore();

  const handleBack = () => {
    setSelectedRepo(null);
    setPhase('landing');
    setRepos([]);
  };

  const handleNewSearch = async (newUser: string) => {
    if (!newUser.trim() || newUser === username) return;
    triggerGlitch();
    setSelectedRepo(null);
    setPhase('loading');
    try {
      const repos = await fetchDeadRepos(newUser.trim());
      setRepos(repos);
      triggerGlitch();
      setTimeout(() => setPhase('graveyard'), 300);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setPhase('error');
    }
  };

  return (
    <>
      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 pointer-events-none"
        style={{ zIndex: 10 }}
      >
        <div className="pointer-events-auto">
          <button
            onClick={handleBack}
            className="font-mono text-xs uppercase tracking-widest transition-colors duration-200"
            style={{
              color: '#334433',
              background: 'transparent',
              border: '1px solid #334433',
              padding: '6px 14px',
              cursor: 'crosshair',
              letterSpacing: '0.25em',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#00ff41';
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#00ff41';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = '#334433';
              (e.currentTarget as HTMLButtonElement).style.borderColor = '#334433';
            }}
          >
            ← Exit
          </button>
        </div>

        <div className="text-center">
          <div
            className="font-gothic"
            style={{ color: '#446644', fontSize: '1.4rem', textShadow: '0 0 10px #00ff4130' }}
          >
            GitHub Graveyard
          </div>
          <div
            className="font-mono"
            style={{ color: '#334433', fontSize: '0.6rem', letterSpacing: '0.3em', marginTop: 2 }}
          >
            @{username} — {repos.length} SOULS DEPARTED
          </div>
        </div>

        <div
          className="font-mono text-right"
          style={{ color: '#223322', fontSize: '0.6rem', letterSpacing: '0.15em' }}
        >
          <div>CLICK TOMBSTONE</div>
          <div>TO READ EPITAPH</div>
        </div>
      </div>

      {/* Bottom legend */}
      <div
        className="absolute bottom-6 left-6 pointer-events-none"
        style={{ zIndex: 10 }}
      >
        <div
          className="font-mono"
          style={{ color: '#223322', fontSize: '0.55rem', letterSpacing: '0.15em', lineHeight: 1.8 }}
        >
          <div>⬡ SIZE = STARS</div>
          <div>⬡ GLOW = HOVER</div>
          <div>⬡ 90+ DAYS INACTIVE</div>
        </div>
      </div>
    </>
  );
}
