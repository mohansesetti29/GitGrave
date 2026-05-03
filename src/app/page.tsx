'use client';

import dynamic from 'next/dynamic';

const GraveyardApp = dynamic(() => import('@/components/GraveyardApp'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen bg-black flex items-center justify-center">
      <div className="text-green-500 font-mono text-sm animate-pulse">INITIALIZING GRAVEYARD...</div>
    </div>
  ),
});

export default function Home() {
  return <GraveyardApp />;
}
