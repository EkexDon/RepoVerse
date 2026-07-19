export type Repository = {
  id: string;
  name: string;
  fullName: string;
  description: string;
  language: string;
  languageColor: string;
  commits: number;
  stars: number;
  pullRequests: number;
  activity: "active" | "steady" | "frozen";
  size: "large" | "medium" | "small";
  x: number;
  y: number;
  orbit: number;
};

export const repositories: Repository[] = [
  {
    id: "orbit",
    name: "orbit-ui",
    fullName: "demo/orbit-ui",
    description: "A motion system for interfaces that need to feel alive.",
    language: "TypeScript",
    languageColor: "#8b7bff",
    commits: 248,
    stars: 892,
    pullRequests: 34,
    activity: "active",
    size: "large",
    x: 53,
    y: 42,
    orbit: 14
  },
  {
    id: "signal",
    name: "signal-engine",
    fullName: "demo/signal-engine",
    description: "Real-time event infrastructure built for graceful scale.",
    language: "Rust",
    languageColor: "#ff8f63",
    commits: 192,
    stars: 438,
    pullRequests: 21,
    activity: "active",
    size: "medium",
    x: 27,
    y: 30,
    orbit: 8
  },
  {
    id: "atlas",
    name: "atlas",
    fullName: "demo/atlas",
    description: "A tactile map of places, paths, and local notes.",
    language: "Swift",
    languageColor: "#f7b54c",
    commits: 136,
    stars: 216,
    pullRequests: 18,
    activity: "steady",
    size: "medium",
    x: 78,
    y: 26,
    orbit: 17
  },
  {
    id: "lumen",
    name: "lumen-labs",
    fullName: "demo/lumen-labs",
    description: "Tiny experiments in light, color, and the browser.",
    language: "JavaScript",
    languageColor: "#f4e05b",
    commits: 89,
    stars: 124,
    pullRequests: 12,
    activity: "steady",
    size: "small",
    x: 18,
    y: 70,
    orbit: 11
  },
  {
    id: "archive",
    name: "archive-2019",
    fullName: "demo/archive-2019",
    description: "An early command-line companion, preserved in ice.",
    language: "Python",
    languageColor: "#6ec5ff",
    commits: 44,
    stars: 31,
    pullRequests: 4,
    activity: "frozen",
    size: "small",
    x: 83,
    y: 72,
    orbit: 21
  }
];

export const profileStats = [
  { label: "constellations", value: "24" },
  { label: "stars earned", value: "2.4k" },
  { label: "days in orbit", value: "186" }
];
