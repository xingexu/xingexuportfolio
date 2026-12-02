"use client";

import { TransitionLink as Link } from "@/components/PageTransitions";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import SocialLinks from "./SocialLinks";

export default function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/home";
  const active = pathname.startsWith("/resume") ? "resume" : pathname === "/projects" ? "projects" : "";
  const dockRef = useRef<HTMLDivElement>(null);
  const recovery = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (dock) dock.dataset.active = active;
    clearTimeout(recovery.current);
    return () => clearTimeout(recovery.current);
  }, [pathname, active]);

  function select(destination: string) {
    const dock = dockRef.current;
    if (!dock) return;
    dock.dataset.active = destination;
    clearTimeout(recovery.current);
    // Restore the current tab if navigation fails or is superseded.
    recovery.current = setTimeout(() => { dock.dataset.active = active; }, 8000);
  }

  return (
    <header className={`nav-bar${isHome ? " nav-home" : ""}`}>
      <nav aria-label="Primary" className="nav-inner">
        <Link className="nav-brand" href="/home" aria-label="Zinger home">
          <span aria-hidden="true">←</span> zinger
        </Link>
        <div className="liquid-glass nav-links" data-active={active} ref={dockRef}>
          <span className="glass-selection" aria-hidden="true" />
          <Link href="/projects" aria-current={active === "projects" ? "page" : undefined} className="nav-link" onNavigate={() => select("projects")}>
            Projects
          </Link>
          {/* startsWith covers /resume/editor too, so the link still lights up in the PDF viewer */}
          <Link href="/resume" aria-current={active === "resume" ? "page" : undefined} className="nav-link" onNavigate={() => select("resume")}>
            Résumé
          </Link>
        </div>
      </nav>
      {isHome && <SocialLinks showLabels />}
    </header>
  );
}
