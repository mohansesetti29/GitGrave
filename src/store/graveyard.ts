import { create } from 'zustand';
import { DeadRepo, AppPhase } from '@/types';

interface GraveyardStore {
  phase: AppPhase;
  username: string;
  repos: DeadRepo[];
  selectedRepo: DeadRepo | null;
  error: string | null;
  isGlitching: boolean;
  setPhase: (phase: AppPhase) => void;
  setUsername: (username: string) => void;
  setRepos: (repos: DeadRepo[]) => void;
  setSelectedRepo: (repo: DeadRepo | null) => void;
  setError: (error: string | null) => void;
  triggerGlitch: () => void;
}

export const useGraveyardStore = create<GraveyardStore>((set) => ({
  phase: 'landing',
  username: '',
  repos: [],
  selectedRepo: null,
  error: null,
  isGlitching: false,
  setPhase: (phase) => set({ phase }),
  setUsername: (username) => set({ username }),
  setRepos: (repos) => set({ repos }),
  setSelectedRepo: (repo) => set({ selectedRepo: repo }),
  setError: (error) => set({ error }),
  triggerGlitch: () => {
    set({ isGlitching: true });
    setTimeout(() => set({ isGlitching: false }), 400);
  },
}));
