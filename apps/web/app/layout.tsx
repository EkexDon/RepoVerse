import type { Metadata } from "next";
import "./globals.css";
import "./cinematic.css";
import "./sync.css";

export const metadata: Metadata = {
  title: "RepoVerse — Your developer universe",
  description: "A cinematic universe for the work you have shipped."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
