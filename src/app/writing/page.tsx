import type { Metadata } from "next";

const description = "Writing by Xinge Xu.";

export const metadata: Metadata = {
  title: "Writing",
  description,
  alternates: { canonical: "/writing" },
  openGraph: { title: "Writing · Xinge Xu", description, url: "/writing" },
};

export default function WritingPage() {
  return (
    <div className="portfolio-page">
      <header className="portfolio-heading">
        <h1>Writing</h1>
        <p>No posts yet.</p>
      </header>
    </div>
  );
}
