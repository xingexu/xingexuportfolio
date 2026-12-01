/* ── Shared site data & config ──────────────────────────────────────────── */

/**
 * Public site URL. Used for canonical tags, Open Graph, sitemap and robots.
 * Set NEXT_PUBLIC_SITE_URL in your deploy environment (e.g. Vercel) to your
 * real domain. The fallback is only used for local development.
 */
export const SITE = {
  name: "Xinge Xu",
  role: "Fullstack Software Developer",
  description:
    "Xinge Xu — Fullstack Software Developer. Grade 12 IB student at Bayview Secondary and incoming Western CS + Ivey AEO student. Building systems, full-stack apps, and business-minded software.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
} as const;

export const PROJECTS = [
  {
    slug: "photogit",
    name: "PhotoGit",
    desc: "Version control for Photoshop. Commit edits, branch off a layout, and restore past versions without flattening or losing a layer.",
    date: "2026-09",
    year: "September 2026",
    url: "https://photogit-three.vercel.app/",
    preview: {
      src: "/images/photogit-preview.png",
      alt: "PhotoGit’s landing page with a mountain landscape rendered in color ASCII",
      width: 1280,
      height: 640,
    },
  },
  {
    slug: "drift",
    name: "Drift",
    desc: "My first macOS app helps students stay focused with activity tracking, website blocking, and study-session insights.",
    date: "2026-07",
    year: "July 2026",
    url: "https://trydriftfocus.vercel.app/",
    preview: {
      src: "/images/drift-full-preview.png",
      alt: "Drift’s macOS focus app landing page",
      width: 1800,
      height: 1044,
    },
  },
] as const;

// Keeping all the outbound links in one spot makes it easy to update an
// address once and have it change everywhere it's used (footer, JSON-LD, etc).
export const LINKS = {
  github: "https://github.com/xingexu",
  lichess: "https://lichess.org/@/zinger6767",
  volleyball: "https://www.instagram.com/ziggyvb/",
  linkedin: "https://www.linkedin.com/in/xinge-xu-5b4191306/",
  // Gmail compose in a new tab (mailto: silently fails without a mail app)
  email: "https://mail.google.com/mail/?view=cm&fs=1&to=xxu767@uwo.ca",
} as const;
