import { DeadRepo } from '@/types';

const DEAD_THRESHOLD_DAYS = 90;

function daysSince(dateStr: string): number {
  const date = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
}

function getCauseOfDeath(repo: {
  openIssues: number;
  forks: number;
  description: string | null;
  daysDead: number;
  language: string | null;
}): string {
  const causes = [];
  if (repo.daysDead > 365 * 3) causes.push('Abandoned to the void');
  else if (repo.daysDead > 365) causes.push('Forgotten by its creator');
  else causes.push('Stopped receiving commits');
  if (repo.openIssues > 20) causes.push('Drowned in unresolved issues');
  if (!repo.description) causes.push('Unnamed and unmourned');
  if (repo.forks > 0 && repo.daysDead > 180) causes.push('Outlived by its forks');
  return causes[0] || 'Cause unknown';
}

export async function fetchDeadRepos(username: string): Promise<DeadRepo[]> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'GitHub-Graveyard-App',
  };

  // Check user exists first
  const userResp = await fetch(`https://api.github.com/users/${username}`, { headers });
  if (!userResp.ok) {
    if (userResp.status === 404) throw new Error(`User "${username}" not found`);
    if (userResp.status === 403) throw new Error('GitHub API rate limit reached. Try again later.');
    throw new Error(`GitHub API error: ${userResp.status}`);
  }

  // Fetch all repos (paginated up to 100)
  const repoResp = await fetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed&direction=asc`,
    { headers }
  );
  if (!repoResp.ok) throw new Error('Failed to fetch repositories');

  const rawRepos = await repoResp.json();

  const deadRepos: DeadRepo[] = rawRepos
    .filter((r: Record<string, unknown>) => {
      const pushedAt = r.pushed_at as string | null;
      if (!pushedAt) return true;
      return daysSince(pushedAt) >= DEAD_THRESHOLD_DAYS;
    })
    .map((r: Record<string, unknown>) => {
      const pushedAt = (r.pushed_at as string) || (r.created_at as string);
      const daysDead = daysSince(pushedAt);
      const partial = {
        openIssues: r.open_issues_count as number,
        forks: r.forks_count as number,
        description: r.description as string | null,
        daysDead,
        language: r.language as string | null,
      };
      return {
        id: r.id as number,
        name: r.name as string,
        fullName: r.full_name as string,
        description: r.description as string | null,
        stars: r.stargazers_count as number,
        forks: r.forks_count as number,
        language: r.language as string | null,
        createdAt: r.created_at as string,
        pushedAt,
        daysDead,
        causeOfDeath: getCauseOfDeath(partial),
        url: r.html_url as string,
        openIssues: r.open_issues_count as number,
        size: r.size as number,
        topics: (r.topics as string[]) || [],
      } as DeadRepo;
    })
    .slice(0, 40);

  if (deadRepos.length === 0) {
    throw new Error(`No dead repositories found for "${username}". All repos are still alive.`);
  }

  return deadRepos;
}
