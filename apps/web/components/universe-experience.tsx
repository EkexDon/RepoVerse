"use client";

import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { GalaxyScene } from "./galaxy-scene";
import { repositories as mockRepos, type Repository } from "../lib/mock-data";
import { fetchGitHubRepositories, fetchGitHubProfile, fetchGitHubReadme, fetchRepositoryLanguages, fetchRepositoryTechStack, calculateProfileRating, type GitHubProfile, type ProfileRating, type RepositoryLanguage, type RepositoryTechnology } from "../lib/github";

const statusCopy: Record<Repository["activity"], string> = {
  active: "Live signal",
  steady: "Stable orbit",
  frozen: "Cryogenic archive"
};

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="RepoVerse home">
      <span className="logo-glyph" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>REPO<span>VERSE</span></span>
    </a>
  );
}

function Icon({ name }: { name: "arrow" | "pause" | "play" | "crosshair" }) {
  if (name === "arrow") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M8 4h8v8" /></svg>;
  if (name === "crosshair") return <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="5" /><path d="M10 1v4M10 15v4M1 10h4M15 10h4" /></svg>;
  if (name === "pause") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 5v10M14 5v10" /></svg>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 8 5-8 5Z" /></svg>;
}

function RepositoryRail({ repos, selectedId, onSelect }: { repos: Repository[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="repository-rail" role="toolbar" aria-label="Repository worlds">
      {repos.map((repository, index) => (
        <button
          key={repository.id}
          className={repository.id === selectedId ? "rail-item selected" : "rail-item"}
          onClick={() => onSelect(repository.id)}
          aria-pressed={repository.id === selectedId}
        >
          <span className="rail-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="rail-orb" style={{ "--repository-color": repository.languageColor } as React.CSSProperties} />
          <span className="rail-copy"><b>{repository.name}</b><small>{repository.language} · {repository.stars} stars</small></span>
        </button>
      ))}
    </div>
  );
}

export function UniverseExperience() {
  const [repos, setRepos] = useState<Repository[]>(mockRepos);
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState(mockRepos[0].id);
  const [entered, setEntered] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [readmeOpen, setReadmeOpen] = useState(false);
  const [readmeContent, setReadmeContent] = useState<string | null>(null);
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeCache, setReadmeCache] = useState<Record<string, string>>({});
  const [rating, setRating] = useState<ProfileRating | null>(null);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [analysisCache, setAnalysisCache] = useState<Record<string, { languages: RepositoryLanguage[]; technologies: RepositoryTechnology[] }>>({});
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const selected = useMemo(() => repos.find((repository) => repository.id === selectedId) ?? repos[0], [repos, selectedId]);
  const selectedAnalysis = analysisCache[selected.fullName];

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!selected?.fullName || analysisCache[selected.fullName]) return;
    const [owner, repo] = selected.fullName.split("/");
    if (!owner || !repo) return;
    if (owner === "demo") {
      setAnalysisCache((previous) => ({
        ...previous,
        [selected.fullName]: {
          languages: [{ name: selected.language, bytes: 1, percentage: 100, color: selected.languageColor }],
          technologies: [],
        },
      }));
      return;
    }

    let active = true;
    setAnalysisLoading(true);
    Promise.allSettled([
      fetchRepositoryLanguages(owner, repo),
      fetchRepositoryTechStack(owner, repo),
    ]).then(([languagesResult, technologiesResult]) => {
      if (!active) return;
      setAnalysisCache((previous) => ({
        ...previous,
        [selected.fullName]: {
          languages: languagesResult.status === "fulfilled" ? languagesResult.value : [],
          technologies: technologiesResult.status === "fulfilled" ? technologiesResult.value : [],
        },
      }));
    }).finally(() => {
      if (active) setAnalysisLoading(false);
    });

    return () => { active = false; };
  }, [selected, analysisCache]);

  const handleFetch = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const [profileData, repoResult] = await Promise.all([
        fetchGitHubProfile(trimmed),
        fetchGitHubRepositories(trimmed),
      ]);
      const repoData = repoResult.repos;
      if (repoData.length === 0) {
        setError(`No public repositories found for "${trimmed}".`);
        setLoading(false);
        return;
      }
      const ratingData = calculateProfileRating(profileData, repoResult.rawRepos);
      setProfile(profileData);
      setRepos(repoData);
      setRating(ratingData);
      setSelectedId(repoData[0].id);
      setEntered(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Failed to fetch GitHub data.");
    } finally {
      setLoading(false);
    }
  };

  const openReadme = async () => {
    if (readmeOpen) { setReadmeOpen(false); return; }
    setReadmeOpen(true);
    if (readmeCache[selected.fullName]) { setReadmeContent(readmeCache[selected.fullName]); return; }
    setReadmeLoading(true);
    setReadmeContent(null);
    try {
      const [owner, repo] = selected.fullName.split("/");
      const content = await fetchGitHubReadme(owner, repo);
      setReadmeCache((prev) => ({ ...prev, [selected.fullName]: content }));
      setReadmeContent(content);
    } catch {
      setReadmeContent("Failed to load README.");
    } finally {
      setReadmeLoading(false);
    }
  };

  const enterUniverse = () => {
    setEntered(true);
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(".rail-item.selected")?.focus(), reducedMotion ? 0 : 900);
  };

  return (
    <main id="top" className={`experience ${entered ? "entered" : ""}`}>
      <section className="cinematic-stage" aria-labelledby="hero-title">
        <div className="scene-layer" aria-hidden="true">
          <GalaxyScene repositories={repos} selectedId={selectedId} entered={entered} paused={paused} reducedMotion={reducedMotion} onSelect={setSelectedId} />
        </div>
        <div className="grain" aria-hidden="true" />
        <div className="scanline" aria-hidden="true" />

        <header className="topbar">
          <Logo />
          <div className="system-status"><i /> SYSTEM ONLINE <span>07.19.26</span></div>
          <nav aria-label="Primary navigation">
            <button type="button" onClick={() => setEntered(false)}>Origin</button>
            <button type="button" onClick={enterUniverse}>Universe</button>
            <a href="#manifesto">Manifesto</a>
          </nav>
          <form className="username-form" onSubmit={handleFetch}>
            <input
              type="text"
              className="username-input"
              placeholder="GitHub username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={loading}
              aria-label="GitHub username"
              spellCheck={false}
              autoComplete="off"
            />
            <button type="submit" className="connect-button" disabled={loading}>
              {loading ? "Forging…" : <>Forge universe <Icon name="arrow" /></>}
            </button>
          </form>
        </header>

        <div className="coordinates" aria-hidden="true"><span>43.6532° N</span><span>79.3832° W</span></div>
        <div className="side-mark side-mark-left" aria-hidden="true">RV / EXP-01</div>
        <div className="side-mark side-mark-right" aria-hidden="true">SCROLL TO TRANSMIT</div>

        <div className="hero-interface">
          <p className="kicker"><span>001</span> Interactive developer universe</p>
          <h1 id="hero-title"><span>CODE HAS</span><strong>GRAVITY.</strong></h1>
          <p className="hero-copy">Every repository becomes a world. Every commit leaves a signal. Enter the living archive of what you build.</p>
          {error && <p className="hero-error" role="alert">{error}</p>}
          <div className="hero-actions">
            <button className="enter-button" type="button" onClick={enterUniverse}>
              <span className="enter-icon"><Icon name="crosshair" /></span>
              <span><b>Enter universe</b><small>Initialize spatial system</small></span>
              <Icon name="arrow" />
            </button>
            <div className="build-index"><span>BUILD INDEX</span><b>{String(repos.length * 497).padStart(5, "0")}</b><i /></div>
          </div>
        </div>

        <div className="universe-hud" aria-hidden={!entered}>
          <div className="hud-heading"><span>Personal universe</span><b>{profile?.name ?? profile?.login ?? "UNKNOWN"}</b><small>{String(repos.length).padStart(2, "0")} repositories in orbit</small></div>
          {rating && (
            <button type="button" className="rating-trigger" onClick={() => setRatingOpen((v) => !v)} aria-pressed={ratingOpen}>
              <span className="rating-grade" data-grade={rating.grade}>{rating.grade}</span>
              <span className="rating-score"><b>{rating.overall}</b><small>/100</small></span>
              <span className="rating-label">Profile rating</span>
              <Icon name="arrow" />
            </button>
          )}
          {rating && ratingOpen && (
            <aside className="rating-panel" aria-live="polite">
              <div className="rating-panel-header">
                <div className="rating-overall">
                  <span className="rating-big-grade" data-grade={rating.grade}>{rating.grade}</span>
                  <div><b>{rating.overall}<small>/100</small></b><span>Overall score</span></div>
                </div>
                <button type="button" onClick={() => setRatingOpen(false)} aria-label="Close rating"><Icon name="crosshair" /></button>
              </div>
              <p className="rating-verdict">{rating.verdict}</p>
              <div className="rating-categories">
                {rating.categories.map((cat) => (
                  <div key={cat.key} className="rating-category">
                    <div className="rating-cat-header"><span>{cat.label}</span><b>{cat.score}<small>/{cat.max}</small></b></div>
                    <div className="rating-bar"><div className="rating-bar-fill" style={{ width: `${(cat.score / cat.max) * 100}%` }} /></div>
                    <p className="rating-cat-detail">{cat.detail}</p>
                  </div>
                ))}
              </div>
              <div className="rating-stats">
                <div><span>Total stars</span><b>{rating.stats.totalStars}</b></div>
                <div><span>Total forks</span><b>{rating.stats.totalForks}</b></div>
                <div><span>Languages</span><b>{rating.stats.languages.length}</b></div>
                <div><span>Top language</span><b>{rating.stats.topLanguage}</b></div>
                <div><span>Active repos</span><b>{rating.stats.activeRepos}</b></div>
                <div><span>Archived</span><b>{rating.stats.archivedRepos}</b></div>
                <div><span>With description</span><b>{rating.stats.reposWithDescription}</b></div>
                <div><span>With license</span><b>{rating.stats.reposWithLicense}</b></div>
                <div><span>With homepage</span><b>{rating.stats.reposWithHomepage}</b></div>
                <div><span>With topics</span><b>{rating.stats.reposWithTopics}</b></div>
                <div><span>Account age</span><b>{Math.round(rating.stats.accountAgeDays / 365)}y</b></div>
                <div><span>Avg repo age</span><b>{Math.round(rating.stats.avgRepoAgeDays / 365)}y</b></div>
              </div>
            </aside>
          )}
          <aside className="repository-inspector" aria-live="polite">
            <div className="inspector-scroll">
              <div className="inspector-signal"><i className={selected.activity} /> {statusCopy[selected.activity]}<span>R-{selected.id.slice(0, 3).toUpperCase()}</span></div>
              <div className="inspector-title-row">
                <h2>{selected.name}</h2>
                {selected.archived && <span className="archived-badge">Archived</span>}
              </div>
              <p>{selected.description}</p>
              <div className="repository-meta">
                <span><i style={{ backgroundColor: selected.languageColor }} />{selected.language}</span>
                <span>{selected.license ?? "No license"}</span>
                <span>Created {new Date(selected.createdAt).getFullYear()}</span>
              </div>
              {selected.topics.length > 0 && (
                <div className="topic-list">
                  {selected.topics.slice(0, 6).map((topic) => <span key={topic}>{topic}</span>)}
                </div>
              )}
              <dl>
                <div><dt>Repo size</dt><dd>{selected.commits}</dd></div>
                <div><dt>Stars</dt><dd>{selected.stars}</dd></div>
                <div><dt>Forks</dt><dd>{selected.forks}</dd></div>
                <div><dt>Open issues</dt><dd>{selected.pullRequests}</dd></div>
              </dl>
              <section className="repo-analysis" aria-label="Repository analysis">
                <div className="analysis-heading"><span>Language composition</span>{analysisLoading && <small>Scanning…</small>}</div>
                {selectedAnalysis?.languages.length ? (
                  <>
                    <div className="language-bar" aria-label="Language percentages">
                      {selectedAnalysis.languages.map((language) => (
                        <i key={language.name} style={{ width: `${language.percentage}%`, backgroundColor: language.color }} title={`${language.name} ${language.percentage.toFixed(1)}%`} />
                      ))}
                    </div>
                    <div className="language-legend">
                      {selectedAnalysis.languages.slice(0, 6).map((language) => (
                        <span key={language.name}><i style={{ backgroundColor: language.color }} />{language.name}<b>{language.percentage.toFixed(language.percentage < 1 ? 1 : 0)}%</b></span>
                      ))}
                    </div>
                  </>
                ) : !analysisLoading && <p className="analysis-empty">No language data available.</p>}
                <div className="analysis-heading tech-heading"><span>Detected stack</span></div>
                {selectedAnalysis?.technologies.length ? (
                  <div className="technology-list">
                    {selectedAnalysis.technologies.map((technology) => <span key={technology.name} data-category={technology.category}>{technology.name}<small>{technology.category}</small></span>)}
                  </div>
                ) : !analysisLoading && <p className="analysis-empty">No recognized manifest technologies found.</p>}
              </section>
              <div className="inspector-actions">
                <button type="button" onClick={openReadme} aria-pressed={readmeOpen}>README <Icon name="arrow" /></button>
                <a href={`https://github.com/${selected.fullName}`} target="_blank" rel="noopener noreferrer">GitHub <Icon name="arrow" /></a>
                {selected.homepage && <a href={selected.homepage} target="_blank" rel="noopener noreferrer">Live site <Icon name="arrow" /></a>}
              </div>
            </div>
          </aside>
          {readmeOpen && (
            <aside className="readme-drawer" aria-live="polite">
              <div className="readme-drawer-header">
                <span>README · {selected.fullName}</span>
                <button type="button" onClick={() => setReadmeOpen(false)} aria-label="Close README"><Icon name="crosshair" /></button>
              </div>
              <div className="readme-drawer-content">
                {readmeLoading ? (
                  <p className="readme-loading">Loading README…</p>
                ) : (
                  <div className="readme-markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        img: ({ src, alt }) => {
                          if (!src) return null;
                          const absoluteSrc = src.startsWith("http") ? src : `https://raw.githubusercontent.com/${selected.fullName}/main/${src.replace(/^\.?\//, "")}`;
                          return <img src={absoluteSrc} alt={alt ?? ""} loading="lazy" />;
                        },
                        a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
                      }}
                    >
                      {readmeContent ?? ""}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </aside>
          )}
          <RepositoryRail repos={repos} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <div className="scene-toolbar">
          <span>REAL-TIME ORBITAL ENGINE</span>
          <i />
          <button type="button" onClick={() => setPaused((value) => !value)} aria-pressed={paused}><Icon name={paused ? "play" : "pause"} /> {paused ? "Resume" : "Pause"}</button>
          <span className="fps">60 FPS</span>
        </div>
        <div className="webgl-fallback" role="status">Spatial system unavailable. Repository controls remain accessible below.</div>
      </section>

      <section id="manifesto" className="manifesto" aria-labelledby="manifesto-title">
        <p className="section-code">02 / THE SYSTEM</p>
        <h2 id="manifesto-title">YOUR HISTORY,<br /><em>WITH MASS.</em></h2>
        <div className="manifesto-grid">
          <article><span>01</span><h3>Living worlds</h3><p>Repositories orbit according to momentum. Active work burns brighter. Dormant projects freeze in deep space.</p></article>
          <article><span>02</span><h3>Physical history</h3><p>Commits become energy. Pull requests become satellites. Every action changes the system around it.</p></article>
          <article><span>03</span><h3>Reactive space</h3><p>Your pointer bends the field. Selection changes camera gravity. Motion is part of the information architecture.</p></article>
        </div>
      </section>
    </main>
  );
}
