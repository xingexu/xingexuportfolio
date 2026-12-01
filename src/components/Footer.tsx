"use client";

import { usePathname } from "next/navigation";
import SocialLinks from "./SocialLinks";

export default function Footer() {
  const pathname = usePathname();
  if (pathname === "/home") return null;

  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span className="site-footer-copyright">© {year} Xinge Xu</span>
        <SocialLinks />
      </div>
    </footer>
  );
}
