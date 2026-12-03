"use client";

import { TransitionLink as Link } from "@/components/PageTransitions";
import { usePathname } from "next/navigation";
import SocialLinks from "./SocialLinks";

export default function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/home";
  const isResume = pathname === "/resume" || pathname.startsWith("/resume/");

  return (
    <header className={`nav-bar${isHome ? " nav-home" : ""}`}>
      <nav aria-label="Primary" className="nav-inner">
        <Link className="nav-brand" href="/home" aria-label="Zinger home">
          <span aria-hidden="true">←</span> zinger
        </Link>
        <div className="nav-links">
          <Link href="/projects" aria-current={pathname === "/projects" ? "page" : undefined} className="nav-link">
            {isHome ? "Check out what I’ve built" : "Projects"}
            {isHome && <span aria-hidden="true">→</span>}
          </Link>
          <Link href="/resume" aria-current={isResume ? "page" : undefined} className="nav-link">
            Résumé
            {isHome && <span aria-hidden="true">→</span>}
          </Link>
          <Link href="/writing" aria-current={pathname === "/writing" ? "page" : undefined} className="nav-link">
            Writing
            {isHome && <span aria-hidden="true">→</span>}
          </Link>
        </div>
      </nav>
      {isHome && <SocialLinks showLabels />}
    </header>
  );
}
