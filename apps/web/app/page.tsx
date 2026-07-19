"use client";

import dynamic from "next/dynamic";

const UniverseExperience = dynamic(
  () => import("../components/universe-experience").then((m) => ({ default: m.UniverseExperience })),
  { ssr: false, loading: () => <div className="scene-fallback" /> }
);

export default function Home() {
  return <UniverseExperience />;
}
