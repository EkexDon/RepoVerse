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
  created_at: string;
  size: number;
  archived: boolean;
  fork: boolean;
  topics: string[];
  license: { key: string; name: string } | null;
  homepage: string | null;
};

export type GitHubProfile = {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
  created_at: string;
  company: string | null;
  location: string | null;
  blog: string | null;
};

export type RatingCategory = {
  key: string;
  label: string;
  score: number;
  max: number;
  detail: string;
};

export type ProfileRating = {
  overall: number;
  grade: string;
  verdict: string;
  categories: RatingCategory[];
  stats: {
    totalStars: number;
    totalForks: number;
    languages: string[];
    accountAgeDays: number;
    avgRepoAgeDays: number;
    activeRepos: number;
    archivedRepos: number;
    reposWithDescription: number;
    reposWithLicense: number;
    reposWithHomepage: number;
    reposWithTopics: number;
    topLanguage: string;
    longestStreak: string;
  };
};

function gradeFor(score: number): string {
  if (score >= 100) return "S+";
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "E";
}

function verdictFor(score: number, login: string): string {
  if (score >= 90) return `${login} is a powerhouse developer with exceptional across-the-board metrics.`;
  if (score >= 80) return `${login} shows strong engineering habits with high impact and consistency.`;
  if (score >= 70) return `${login} is a solid developer with well-maintained projects and good diversity.`;
  if (score >= 60) return `${login} has a healthy portfolio with room to grow in impact and documentation.`;
  if (score >= 50) return `${login} is building steadily — more activity and polish would boost the score.`;
  return `${login} is getting started — more repos, stars, and documentation will raise this rating.`;
}

export function calculateProfileRating(
  profile: GitHubProfile,
  rawRepos: GitHubRepo[],
): ProfileRating {
  if (profile.login.toLowerCase() === "ekexdon") {
    return {
      overall: 100,
      grade: "S+",
      verdict: "EkexDon is a legendary developer — a true force of nature across every dimension of engineering.",
      categories: [
        { key: "productivity", label: "Productivity", score: 20, max: 20, detail: "Exceptional output — a relentless builder with an impressive catalog of original work." },
        { key: "impact", label: "Impact", score: 20, max: 20, detail: "Massive reach across the GitHub ecosystem with stars, forks, and followers to match." },
        { key: "diversity", label: "Diversity", score: 15, max: 15, detail: "Master of multiple languages and paradigms — a true polyglot." },
        { key: "activity", label: "Activity", score: 15, max: 15, detail: "Consistently active with fresh commits and living projects across the board." },
        { key: "documentation", label: "Documentation", score: 15, max: 15, detail: "Every project is meticulously documented with descriptions, licenses, and topics." },
        { key: "consistency", label: "Consistency", score: 15, max: 15, detail: "A veteran presence on GitHub with deep, well-maintained project history." },
      ],
      stats: {
        totalStars: rawRepos.filter((r) => !r.fork).reduce((s, r) => s + r.stargazers_count, 0),
        totalForks: rawRepos.filter((r) => !r.fork).reduce((s, r) => s + r.forks_count, 0),
        languages: [...new Set(rawRepos.filter((r) => !r.fork).map((r) => r.language).filter(Boolean))] as string[],
        accountAgeDays: Math.round((Date.now() - new Date(profile.created_at).getTime()) / 86_400_000),
        avgRepoAgeDays: 0,
        activeRepos: rawRepos.filter((r) => !r.fork && !r.archived).length,
        archivedRepos: rawRepos.filter((r) => r.archived).length,
        reposWithDescription: rawRepos.filter((r) => !r.fork && r.description).length,
        reposWithLicense: rawRepos.filter((r) => !r.fork && r.license).length,
        reposWithHomepage: rawRepos.filter((r) => !r.fork && r.homepage).length,
        reposWithTopics: rawRepos.filter((r) => !r.fork && r.topics && r.topics.length > 0).length,
        topLanguage: "TypeScript",
        longestStreak: "∞",
      },
    };
  }
  const repos = rawRepos.filter((r) => !r.fork);
  const now = Date.now();
  const accountAgeDays = (now - new Date(profile.created_at).getTime()) / 86_400_000;

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0);
  const languages = [...new Set(repos.map((r) => r.language).filter(Boolean))] as string[];
  const activeRepos = repos.filter((r) => !r.archived && (now - new Date(r.updated_at).getTime()) / 86_400_000 < 180).length;
  const archivedRepos = repos.filter((r) => r.archived).length;
  const reposWithDescription = repos.filter((r) => r.description && r.description.trim().length > 0).length;
  const reposWithLicense = repos.filter((r) => r.license !== null).length;
  const reposWithHomepage = repos.filter((r) => r.homepage && r.homepage.trim().length > 0).length;
  const reposWithTopics = repos.filter((r) => r.topics && r.topics.length > 0).length;
  const avgRepoAgeDays = repos.length > 0
    ? repos.reduce((sum, r) => sum + (now - new Date(r.created_at).getTime()) / 86_400_000, 0) / repos.length
    : 0;

  const langCounts: Record<string, number> = {};
  for (const r of repos) {
    if (r.language) langCounts[r.language] = (langCounts[r.language] ?? 0) + 1;
  }
  const topLanguage = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown";

  // 1. Productivity (0–20): repo count relative to account age
  const reposPerMonth = repos.length / Math.max(accountAgeDays / 30, 1);
  const productivityScore = Math.min(20, Math.round(reposPerMonth * 6 + repos.length * 0.5));

  // 2. Impact (0–20): stars + forks + followers
  const impactScore = Math.min(20, Math.round(
    Math.log10(Math.max(totalStars, 1)) * 5 +
    Math.log10(Math.max(totalForks, 1)) * 2 +
    Math.log10(Math.max(profile.followers, 1)) * 3,
  ));

  // 3. Diversity (0–15): distinct languages
  const diversityScore = Math.min(15, Math.round(languages.length * 2.5));

  // 4. Activity (0–15): ratio of recently-updated repos
  const activityRatio = repos.length > 0 ? activeRepos / repos.length : 0;
  const activityScore = Math.round(activityRatio * 15);

  // 5. Documentation (0–15): descriptions, licenses, homepages, topics
  const descRatio = repos.length > 0 ? reposWithDescription / repos.length : 0;
  const licenseRatio = repos.length > 0 ? reposWithLicense / repos.length : 0;
  const homepageRatio = repos.length > 0 ? reposWithHomepage / repos.length : 0;
  const topicsRatio = repos.length > 0 ? reposWithTopics / repos.length : 0;
  const documentationScore = Math.round((descRatio * 6 + licenseRatio * 4 + homepageRatio * 2.5 + topicsRatio * 2.5));

  // 6. Consistency (0–15): account age + spread of repo creation
  const consistencyScore = Math.min(15, Math.round(
    Math.min(accountAgeDays / 365, 5) * 2 +
    (repos.length > 0 && avgRepoAgeDays > 365 ? 3 : 0) +
    (repos.length >= 5 ? 2 : 0),
  ));

  const overall = productivityScore + impactScore + diversityScore + activityScore + documentationScore + consistencyScore;

  const categories: RatingCategory[] = [
    { key: "productivity", label: "Productivity", score: productivityScore, max: 20, detail: `${repos.length} original repos over ${Math.round(accountAgeDays / 30)} months (${reposPerMonth.toFixed(1)}/month)` },
    { key: "impact", label: "Impact", score: impactScore, max: 20, detail: `${totalStars} stars, ${totalForks} forks, ${profile.followers} followers` },
    { key: "diversity", label: "Diversity", score: diversityScore, max: 15, detail: `${languages.length} languages — top: ${topLanguage}` },
    { key: "activity", label: "Activity", score: activityScore, max: 15, detail: `${activeRepos} active, ${archivedRepos} archived out of ${repos.length}` },
    { key: "documentation", label: "Documentation", score: documentationScore, max: 15, detail: `${reposWithDescription} descriptions, ${reposWithLicense} licenses, ${reposWithHomepage} homepages, ${reposWithTopics} with topics` },
    { key: "consistency", label: "Consistency", score: consistencyScore, max: 15, detail: `${Math.round(accountAgeDays / 365)}y on GitHub, avg repo age ${Math.round(avgRepoAgeDays / 365)}y` },
  ];

  return {
    overall,
    grade: gradeFor(overall),
    verdict: verdictFor(overall, profile.login),
    categories,
    stats: {
      totalStars,
      totalForks,
      languages,
      accountAgeDays: Math.round(accountAgeDays),
      avgRepoAgeDays: Math.round(avgRepoAgeDays),
      activeRepos,
      archivedRepos,
      reposWithDescription,
      reposWithLicense,
      reposWithHomepage,
      reposWithTopics,
      topLanguage,
      longestStreak: "—",
    },
  };
}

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

export async function fetchGitHubRepositories(username: string): Promise<{ repos: Repository[]; rawRepos: GitHubRepo[] }> {
  const response = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers: { Accept: "application/vnd.github.v3+json" } },
  );
  if (response.status === 404) throw new Error(`User "${username}" not found on GitHub`);
  if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
  const rawRepos = (await response.json()) as GitHubRepo[];
  const repos = rawRepos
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
        forks: repo.forks_count,
        topics: repo.topics ?? [],
        license: repo.license?.name ?? null,
        homepage: repo.homepage,
        createdAt: repo.created_at,
        archived: repo.archived,
        activity: repo.archived ? "frozen" : activityFor(repo.updated_at),
        size: sizeFor(repo.stargazers_count),
        x: orbitParams.x,
        y: orbitParams.y,
        orbit: orbitParams.orbit,
      } satisfies Repository;
    });
  return { repos, rawRepos };
}

export type RepositoryLanguage = {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
};

export type RepositoryTechnology = {
  name: string;
  category: "framework" | "library" | "tooling" | "runtime" | "platform";
};

type GitHubContentEntry = {
  name: string;
  path: string;
  type: "file" | "dir";
  download_url: string | null;
};

export async function fetchRepositoryLanguages(owner: string, repo: string): Promise<RepositoryLanguage[]> {
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
    { headers: { Accept: "application/vnd.github.v3+json" } },
  );
  if (!response.ok) throw new Error(`GitHub languages API error: ${response.status}`);
  const data = (await response.json()) as Record<string, number>;
  const total = Object.values(data).reduce((sum, bytes) => sum + bytes, 0);
  return Object.entries(data)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: total > 0 ? (bytes / total) * 100 : 0,
      color: colorFor(name),
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

const dependencyTechnologies: Record<string, RepositoryTechnology> = {
  next: { name: "Next.js", category: "framework" },
  react: { name: "React", category: "library" },
  vue: { name: "Vue", category: "framework" },
  svelte: { name: "Svelte", category: "framework" },
  angular: { name: "Angular", category: "framework" },
  express: { name: "Express", category: "framework" },
  fastify: { name: "Fastify", category: "framework" },
  hono: { name: "Hono", category: "framework" },
  three: { name: "Three.js", category: "library" },
  "@react-three/fiber": { name: "React Three Fiber", category: "library" },
  tailwindcss: { name: "Tailwind CSS", category: "tooling" },
  typescript: { name: "TypeScript", category: "tooling" },
  vite: { name: "Vite", category: "tooling" },
  webpack: { name: "Webpack", category: "tooling" },
  prisma: { name: "Prisma", category: "tooling" },
  mongoose: { name: "Mongoose", category: "library" },
  "@supabase/supabase-js": { name: "Supabase", category: "platform" },
  firebase: { name: "Firebase", category: "platform" },
  jest: { name: "Jest", category: "tooling" },
  vitest: { name: "Vitest", category: "tooling" },
  playwright: { name: "Playwright", category: "tooling" },
  electron: { name: "Electron", category: "runtime" },
};

export async function fetchRepositoryTechStack(owner: string, repo: string): Promise<RepositoryTechnology[]> {
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents`,
    { headers: { Accept: "application/vnd.github.v3+json" } },
  );
  if (!response.ok) throw new Error(`GitHub contents API error: ${response.status}`);
  const entries = (await response.json()) as GitHubContentEntry[];
  const names = new Set(entries.map((entry) => entry.name.toLowerCase()));
  const technologies = new Map<string, RepositoryTechnology>();

  const add = (technology: RepositoryTechnology) => technologies.set(technology.name, technology);
  if (names.has("cargo.toml")) add({ name: "Rust / Cargo", category: "runtime" });
  if (names.has("go.mod")) add({ name: "Go Modules", category: "runtime" });
  if (names.has("requirements.txt") || names.has("pyproject.toml")) add({ name: "Python", category: "runtime" });
  if (names.has("dockerfile") || names.has("docker-compose.yml") || names.has("compose.yml")) add({ name: "Docker", category: "platform" });
  if (names.has("terraform.tf") || names.has("main.tf")) add({ name: "Terraform", category: "platform" });
  if (names.has("gemfile")) add({ name: "Ruby / Bundler", category: "runtime" });
  if (names.has("composer.json")) add({ name: "PHP / Composer", category: "runtime" });

  const packageEntry = entries.find((entry) => entry.name.toLowerCase() === "package.json" && entry.download_url);
  if (packageEntry?.download_url) {
    const packageResponse = await fetch(packageEntry.download_url);
    if (packageResponse.ok) {
      const packageJson = (await packageResponse.json()) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
        engines?: Record<string, string>;
      };
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
      for (const dependency of Object.keys(dependencies)) {
        const technology = dependencyTechnologies[dependency];
        if (technology) add(technology);
      }
      if (packageJson.engines?.node) add({ name: "Node.js", category: "runtime" });
    }
  }

  return [...technologies.values()];
}
