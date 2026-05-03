export interface DeadRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  createdAt: string;
  pushedAt: string;
  daysDead: number;
  causeOfDeath: string;
  url: string;
  openIssues: number;
  size: number;
  topics: string[];
}

export type AppPhase = 'landing' | 'loading' | 'graveyard' | 'error';
