import { createDecipheriv } from "node:crypto";
import { PrismaClient, type SyncJob } from "@prisma/client";

const prisma = new PrismaClient();
const languageColors: Record<string, string> = {
  TypeScript: "#8b7bff", JavaScript: "#f4e05b", Rust: "#ff8f63", Swift: "#f7b54c",
  Python: "#6ec5ff", Go: "#63d8ff", Java: "#ff6b6b", Ruby: "#ff5f71", C: "#a8b4d6", "C++": "#f34b7d"
};

type GitHubRepository = {
  id: number; name: string; full_name: string; description: string | null; html_url: string;
  language: string | null; stargazers_count: number; forks_count: number; open_issues_count: number;
  size: number; fork: boolean; archived: boolean; private: boolean; pushed_at: string | null;
  created_at: string; updated_at: string;
};

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function decryptToken(payload: string) {
  const key = Buffer.from(required("TOKEN_ENCRYPTION_KEY"), "base64");
  const [iv, tag, encrypted] = payload.split(".").map((value) => Buffer.from(value, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

async function fetchRepositories(token: string) {
  const repositories: GitHubRepository[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const response = await fetch(`https://api.github.com/user/repos?visibility=all&affiliation=owner&sort=updated&per_page=100&page=${page}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
    });
    if (response.status === 401) throw new Error("AUTH_REVOKED");
    if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
      throw new Error(`RATE_LIMITED:${response.headers.get("x-ratelimit-reset") ?? "0"}`);
    }
    if (!response.ok) throw new Error(`GITHUB_${response.status}`);
    const pageItems = await response.json() as GitHubRepository[];
    repositories.push(...pageItems);
    if (pageItems.length < 100) break;
  }
  return repositories;
}

async function execute(job: SyncJob) {
  const connection = await prisma.oAuthConnection.findUnique({
    where: { id: job.connectionId },
    include: { identity: { include: { profile: true } } }
  });
  if (!connection || connection.status !== "ACTIVE" || !connection.identity.profile) throw new Error("CONNECTION_REVOKED");
  await prisma.syncJob.update({ where: { id: job.id }, data: { stage: "repositories", progress: 15 } });
  const repositories = await fetchRepositories(decryptToken(connection.tokenCiphertext));
  const profile = connection.identity.profile;

  await prisma.$transaction(async (transaction) => {
    for (const repository of repositories) {
      await transaction.repository.upsert({
        where: { providerRepoId: String(repository.id) },
        create: {
          profileId: profile.id, providerRepoId: String(repository.id), name: repository.name, fullName: repository.full_name,
          description: repository.description, url: repository.html_url, primaryLanguage: repository.language,
          primaryColor: repository.language ? languageColors[repository.language] ?? "#8994b8" : null,
          stars: repository.stargazers_count, forks: repository.forks_count, openIssues: repository.open_issues_count,
          sizeKb: repository.size, isFork: repository.fork, isArchived: repository.archived, isPrivate: repository.private,
          pushedAt: repository.pushed_at ? new Date(repository.pushed_at) : null,
          providerCreatedAt: new Date(repository.created_at), providerUpdatedAt: new Date(repository.updated_at)
        },
        update: {
          name: repository.name, fullName: repository.full_name, description: repository.description, url: repository.html_url,
          primaryLanguage: repository.language, primaryColor: repository.language ? languageColors[repository.language] ?? "#8994b8" : null,
          stars: repository.stargazers_count, forks: repository.forks_count, openIssues: repository.open_issues_count,
          sizeKb: repository.size, isArchived: repository.archived, isPrivate: repository.private,
          pushedAt: repository.pushed_at ? new Date(repository.pushed_at) : null, providerUpdatedAt: new Date(repository.updated_at)
        }
      });
    }
    await transaction.profile.update({
      where: { id: profile.id },
      data: {
        totalRepositories: repositories.length,
        totalStars: repositories.reduce((total, repository) => total + repository.stargazers_count, 0),
        totalForks: repositories.reduce((total, repository) => total + repository.forks_count, 0),
        aggregateVersion: { increment: 1 }, lastSyncedAt: new Date()
      }
    });
    await transaction.syncJob.update({ where: { id: job.id }, data: { state: "COMPLETE", stage: "complete", progress: 100, completedAt: new Date() } });
  });
}

async function fail(job: SyncJob, error: unknown) {
  const message = error instanceof Error ? error.message : "UNKNOWN";
  const rateLimit = message.startsWith("RATE_LIMITED:");
  const reset = rateLimit ? new Date(Number(message.split(":")[1]) * 1000) : null;
  const retry = job.attempts < 3 && !["AUTH_REVOKED", "CONNECTION_REVOKED"].includes(message);
  await prisma.syncJob.update({
    where: { id: job.id },
    data: {
      state: retry ? "RETRYING" : "FAILED", stage: retry ? "retrying" : "failed",
      errorCode: message.split(":")[0], errorMessage: "GitHub synchronization could not complete.",
      rateLimitReset: reset, nextAttemptAt: reset ?? new Date(Date.now() + Math.min(300_000, 2 ** job.attempts * 15_000)),
      completedAt: retry ? null : new Date()
    }
  });
}

async function poll() {
  const job = await prisma.syncJob.findFirst({
    where: { state: { in: ["QUEUED", "RETRYING"] }, nextAttemptAt: { lte: new Date() } },
    orderBy: { createdAt: "asc" }
  });
  if (!job) return;
  const claimed = await prisma.syncJob.updateMany({
    where: { id: job.id, state: job.state },
    data: { state: "RUNNING", stage: "starting", attempts: { increment: 1 }, startedAt: new Date() }
  });
  if (!claimed.count) return;
  const activeJob = await prisma.syncJob.findUniqueOrThrow({ where: { id: job.id } });
  try { await execute(activeJob); } catch (error) { await fail(activeJob, error); }
}

process.stdout.write("gitforge-worker ready\n");
setInterval(() => void poll(), 3_000);
void poll();
