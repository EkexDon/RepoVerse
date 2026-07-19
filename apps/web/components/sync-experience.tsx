"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Job = {
  id: string;
  state: "QUEUED" | "RUNNING" | "RETRYING" | "COMPLETE" | "FAILED" | "CANCELLED";
  stage: string;
  progress: number;
  errorMessage?: string | null;
};

type Account = {
  identity: { login: string; displayName?: string | null; avatarUrl?: string | null } | null;
  profile: { totalRepositories: number; totalStars: number; totalForks: number } | null;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const stageCopy: Record<string, string> = {
  queued: "Waiting for a secure sync channel",
  profile: "Mapping your GitHub identity",
  starting: "Initializing repository telemetry",
  repositories: "Pulling repositories into orbit",
  retrying: "GitHub asked us to slow down",
  complete: "Your universe is ready",
  failed: "The signal was interrupted"
};

export function SyncExperience() {
  const [account, setAccount] = useState<Account | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const [accountResponse, jobResponse] = await Promise.all([
          fetch(`${apiUrl}/v1/me`, { credentials: "include" }),
          fetch(`${apiUrl}/v1/sync/status`, { credentials: "include" })
        ]);
        if (!accountResponse.ok || !jobResponse.ok) throw new Error("Your secure session could not be verified.");
        const nextAccount = await accountResponse.json() as Account;
        const nextJob = (await jobResponse.json() as { job: Job | null }).job;
        if (!cancelled) { setAccount(nextAccount); setJob(nextJob); setError(null); }
        if (!cancelled && nextJob && !["COMPLETE", "FAILED", "CANCELLED"].includes(nextJob.state)) window.setTimeout(poll, 1800);
      } catch (reason) {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Sync status is unavailable.");
      }
    };
    void poll();
    return () => { cancelled = true; };
  }, []);

  const progress = job?.state === "COMPLETE" ? 100 : Math.max(job?.progress ?? 5, 5);

  return (
    <main className="sync-page">
      <div className="sync-stars" aria-hidden="true" />
      <header className="sync-header"><Link href="/">REPO<span>VERSE</span></Link><span>SECURE LINK / GITHUB</span></header>
      <section className="sync-console" aria-live="polite">
        <div className="sync-orb" aria-hidden="true"><i /><i /><span>{progress}%</span></div>
        <p className="sync-code">SYNC JOB {job?.id.slice(0, 8).toUpperCase() ?? "PENDING"}</p>
        <h1>{job?.state === "COMPLETE" ? "UNIVERSE ONLINE" : "FORGING YOUR UNIVERSE"}</h1>
        <p>{error ?? stageCopy[job?.stage ?? "queued"] ?? "Reading your GitHub signal"}</p>
        <div className="sync-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></div>
        <div className="sync-stages">
          <span className={progress >= 5 ? "active" : ""}>Identity</span>
          <span className={progress >= 15 ? "active" : ""}>Repositories</span>
          <span className={progress >= 80 ? "active" : ""}>Aggregates</span>
          <span className={progress === 100 ? "active" : ""}>Orbit</span>
        </div>
        {job?.state === "COMPLETE" && (
          <div className="sync-complete">
            <dl><div><dt>Repositories</dt><dd>{account?.profile?.totalRepositories ?? 0}</dd></div><div><dt>Stars</dt><dd>{account?.profile?.totalStars ?? 0}</dd></div><div><dt>Forks</dt><dd>{account?.profile?.totalForks ?? 0}</dd></div></dl>
            <Link href="/">Enter {account?.identity?.login ?? "your"} universe <span>↗</span></Link>
          </div>
        )}
        {(error || job?.state === "FAILED") && <button type="button" onClick={() => window.location.reload()}>Retry status</button>}
      </section>
      <footer className="sync-footer"><span>Encrypted connection</span><span>You can close this page while synchronization continues</span></footer>
    </main>
  );
}
