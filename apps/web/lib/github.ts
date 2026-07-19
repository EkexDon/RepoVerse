import type { Repository } from "./mock-data";

const languageColors: Record<string, string> = {
  TypeScript: "#8b7bff",
  JavaScript: "#f4e05b",
  Python: "#6ec5ff",
  Rust: "#ff8f63",
  Go: "#7fd4ff",
  Swift: "#f7b54c",
  Java: "#e87d5a",
  C: "#a8b8d8",
  "C++": "#a8b8d8",
  "C#": "#b57fff",
  Ruby: "#ff6b6b",
  PHP: "#9d8bff",
  Kotlin: "#c77dff",
  Dart: "#4ac6ff",
  HTML: "#ff7d4a",
  CSS: "#a87dff",
  Shell: "#72ffc6",
  Vue: "#72d392",
  Svelte: "#ff8f63",
  Lua: "#7fd4ff",
  Haskell: "#b57fff",
  Scala: "#ff6b6b",
  Elixir: "#9d8bff",
  Clojure: "#72d392",
  Zig: "#f7b54c",
  "Objective-C": "#e87d5a",
  R: "#6ec5ff",
  Julia: "#c77dff",
  Perl: "#4ac6ff",
};

function colorFor(language: string | null): string {
  if (!language) return "#858ca3";
  return languageColors[language] ?? "#858ca3";
}

function activityFor(updatedAt: string): Repository["activity"] {
  const days = (Date.now() - new Date(updatedAt).getTime()) / 86_400_000;
  if (days < 30) return "active";
  if (days < 180) return "steady";
  return "frozen";
}

function sizeFor(stargazersCount: number): Repository["size"] {
  if (stargazersCount >= 500) return "large";
  if (stargazersCount >= 50) return "medium";
  return "small";
}

type GitHubRepo = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  size: number;
  archived: boolean;
  fork: boolean;
};

export type GitHubProfile = {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
};

export async function fetchGitHubProfile(username: string): Promise<GitHubProfile> {
  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { Accept: "application/vnd.github.v3+json" },
  });
  if (response.status === 404) throw new Error(`User "${username}" not found on GitHub`);
  if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
  return response.json() as Promise<GitHubProfile>;
}

export async function fetchGitHubReadme(owner: string, repo: string): Promise<string> {
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
    { headers: { Accept: "application/vnd.github.v3+json" } },
  );
  if (response.status === 404) return "No README found for this repository.";
  if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
  const data = (await response.json()) as { content: string; encoding: string };
  if (data.encoding === "base64") {
    return atob(data.content.replace(/\n/g, ""));
  }
  return data.content;
}

export async function fetchGitHubRepositories(username: string): Promise<Repository[]> {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers: { Accept: "application/vnd.github.v3+json" } },
  );
  if (response.status === 404) throw new Error(`User "${username}" not found on GitHub`);
  if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
  const repos = (await response.json()) as GitHubRepo[];
  return repos
    .filter((repo) => !repo.fork)
    .map((repo, index) => {
      const orbitIndex = index % 5;
      const orbitParams = [
        { x: 53, y: 42, orbit: 14 },
        { x: 27, y: 30, orbit: 8 },
        { x: 78, y: 26, orbit: 17 },
        { x: 18, y: 70, orbit: 11 },
        { x: 83, y: 72, orbit: 21 },
      ][orbitIndex];
      return {
        id: String(repo.id),
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description ?? "No description provided.",
        language: repo.language ?? "Unknown",
        languageColor: colorFor(repo.language),
        commits: repo.size,
        stars: repo.stargazers_count,
        pullRequests: repo.open_issues_count,
        activity: repo.archived ? "frozen" : activityFor(repo.updated_at),
        size: sizeFor(repo.stargazers_count),
        x: orbitParams.x,
        y: orbitParams.y,
        orbit: orbitParams.orbit,
      } satisfies Repository;
    });
}
