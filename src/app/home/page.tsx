import type { Metadata } from "next";
import { TransitionLink } from "@/components/PageTransitions";
import { greeting } from "@/lib/midnight-ascii";

export const metadata: Metadata = {
  title: "hey, i'm zinger",
  alternates: { canonical: "/home" },
  openGraph: { url: "/home" },
};

export default function Page() {
  return (
    <div className="midnight-home">
      <h1 className="ascii-greeting">{greeting}</h1>
      <div className="han-wordmark" lang="zh-Hans">徐新格</div>
      <nav className="midnight-dock liquid-glass" aria-label="Portfolio">
        <TransitionLink href="/resume">Résumé</TransitionLink>
        <TransitionLink href="/projects">Projects</TransitionLink>
      </nav>
    </div>
  );
}
