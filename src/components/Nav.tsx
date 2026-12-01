"use client";

import { TransitionLink as Link } from "@/components/PageTransitions";
import { usePathname } from "next/navigation";
export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="nav-bar">
      <nav aria-label="Primary" className="nav-inner">
        <Link className="nav-brand" href="/home" aria-label="Zinger home" aria-current={pathname === "/home" ? "page" : undefined}>
          <span aria-hidden="true">/</span>ZINGER
        </Link>
        <div className="nav-links">
          <Link href="/projects" aria-current={pathname === "/projects" ? "page" : undefined} className="nav-link">
            Projects
          </Link>
          {/* startsWith covers /resume/editor too, so the link still lights up in the PDF viewer */}
          <Link href="/resume" aria-current={pathname.startsWith("/resume") ? "page" : undefined} className="nav-link">
            Résumé
          </Link>
        </div>
      </nav>
    </header>
  );
}
