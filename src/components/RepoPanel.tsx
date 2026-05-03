'use client';

import { useEffect, useState } from 'react';
import { useGraveyardStore } from '@/store/graveyard';

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}

function formatDead(days: number): string {
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const rem = days % 365;
    return `${years}y ${rem}d`;
  }
  return `${days} days`;
}

export default function RepoPanel() {
  const { selectedRepo, setSelectedRepo, isGlitching } = useGraveyardStore();
  const [visible, setVisible] = useState(false);
  const [glitchText, setGlitchText] = useState(false);

  useEffect(() => {
    if (selectedRepo) {
      setGlitchText(true);
      setTimeout(() => {
        setVisible(true);
        setGlitchText(false);
      }, 150);
    } else {
      setVisible(false);
    }
  }, [selectedRepo]);

  useEffect(() => {
    if (isGlitching && selectedRepo) {
      setGlitchText(true);
      setTimeout(() => setGlitchText(false), 400);
    }
  }, [isGlitching, selectedRepo]);

  if (!selectedRepo) return null;

  const repo = selectedRepo;
  const langColor: Record<string, string> = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572A5',
    Rust: '#dea584',
    Go: '#00ADD8',
    Java: '#b07219',
    'C++': '#f34b7d',
    C: '#555555',
    Ruby: '#701516',
    PHP: '#4F5D95',
    Swift: '#ffac45',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
  };
  const lc = repo.language ? langColor[repo.language] || '#888' : '#555';

  return (
    <div
      className={`absolute right-6 top-1/2 pointer-events-auto panel-enter ${glitchText ? 'glitch' : ''}`}
      style={{
        transform: 'translateY(-50%)',
        zIndex: 20,
        width: 300,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}
    >
      <div
        style={{
          background: 'rgba(0,5,0,0.92)',
          border: '1px solid #1a3a1a',
          backdropFilter: 'blur(8px)',
          padding: '24px',
        }}
        className="glow-green-box"
      >
        {/* Close button */}
        <button
          onClick={() => setSelectedRepo(null)}
          className="absolute top-3 right-3 font-mono text-xs"
          style={{ color: '#334433', background: 'transparent', border: 'none', cursor: 'crosshair' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#00ff41'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#334433'; }}
        >
          [×]
        </button>

        {/* Header */}
        <div
          className="font-mono mb-1"
          style={{ color: '#334433', fontSize: '0.6rem', letterSpacing: '0.3em' }}
        >
          ✝ OBITUARY
        </div>
        <div
          className="font-gothic mb-3"
          style={{
            color: '#88cc88',
            fontSize: '1.5rem',
            lineHeight: 1.2,
            textShadow: '0 0 15px rgba(0,255,65,0.2)',
            wordBreak: 'break-all',
          }}
        >
          {repo.name}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'linear-gradient(to right, #1a3a1a, #00ff4130, #1a3a1a)', marginBottom: 16 }} />

        {/* Description */}
        {repo.description && (
          <p
            className="font-serif italic mb-4"
            style={{ color: '#556655', fontSize: '0.82rem', lineHeight: 1.5 }}
          >
            "{repo.description}"
          </p>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <StatBox label="Born" value={formatDate(repo.createdAt)} />
          <StatBox label="Last Breath" value={formatDate(repo.pushedAt)} />
          <StatBox label="Time Dead" value={formatDead(repo.daysDead)} highlight />
          <StatBox label="Stars" value={`★ ${repo.stars}`} />
          <StatBox label="Forks" value={`⑂ ${repo.forks}`} />
          <StatBox label="Open Issues" value={`⚠ ${repo.openIssues}`} />
        </div>

        {/* Cause of death */}
        <div
          style={{
            background: '#060e06',
            border: '1px solid #1a2a1a',
            padding: '10px 12px',
            marginBottom: 14,
          }}
        >
          <div
            className="font-mono mb-1"
            style={{ color: '#334433', fontSize: '0.55rem', letterSpacing: '0.25em' }}
          >
            CAUSE OF DEATH
          </div>
          <div
            className="font-serif italic"
            style={{ color: '#668866', fontSize: '0.85rem' }}
          >
            {repo.causeOfDeath}
          </div>
        </div>

        {/* Language badge */}
        {repo.language && (
          <div className="flex items-center gap-2 mb-4">
            <div
              style={{ width: 8, height: 8, borderRadius: '50%', background: lc, flexShrink: 0 }}
            />
            <span
              className="font-mono"
              style={{ color: '#446644', fontSize: '0.7rem', letterSpacing: '0.1em' }}
            >
              {repo.language}
            </span>
          </div>
        )}

        {/* Topics */}
        {repo.topics.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {repo.topics.slice(0, 4).map((t) => (
              <span
                key={t}
                className="font-mono"
                style={{
                  color: '#334433',
                  border: '1px solid #1a2a1a',
                  padding: '2px 6px',
                  fontSize: '0.6rem',
                  letterSpacing: '0.1em',
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* CTA */}
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center font-mono text-xs uppercase tracking-widest transition-all duration-200"
          style={{
            color: '#335533',
            border: '1px solid #1a3a1a',
            padding: '9px',
            letterSpacing: '0.25em',
            textDecoration: 'none',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = '#00ff41';
            (e.currentTarget as HTMLAnchorElement).style.borderColor = '#00ff41';
            (e.currentTarget as HTMLAnchorElement).style.textShadow = '0 0 10px #00ff41';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.color = '#335533';
            (e.currentTarget as HTMLAnchorElement).style.borderColor = '#1a3a1a';
            (e.currentTarget as HTMLAnchorElement).style.textShadow = 'none';
          }}
        >
          View Remains on GitHub
        </a>
      </div>
    </div>
  );
}

function StatBox({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ borderLeft: '1px solid #1a2a1a', paddingLeft: 8 }}>
      <div
        className="font-mono"
        style={{ color: '#334433', fontSize: '0.5rem', letterSpacing: '0.2em', marginBottom: 2 }}
      >
        {label.toUpperCase()}
      </div>
      <div
        className="font-mono"
        style={{
          color: highlight ? '#00ff41' : '#557755',
          fontSize: '0.72rem',
          textShadow: highlight ? '0 0 8px #00ff41' : 'none',
        }}
      >
        {value}
      </div>
    </div>
  );
}
