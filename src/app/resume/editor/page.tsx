import type { Metadata } from "next";
import { TransitionLink as Link } from "@/components/PageTransitions";

export const metadata: Metadata = {
  title: "Resume PDF Viewer",
  description: "Full PDF viewer for Xinge Xu's resume.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResumeEditorPage() {
  return (
    <div className="portfolio-page resume-editor-page">
      <header className="document-actions">
        <Link
          href="/resume"
          className="glass-button"
        >
          <span aria-hidden="true">←</span> Résumé
        </Link>
        <a href="/resume/resume.pdf" className="glass-button">
          Open PDF directly <span aria-hidden="true">↗</span>
        </a>
      </header>
      <div className="resume-editor-frame portfolio-panel">
        <iframe
          className="resume-editor-document"
          src="/resume/resume.pdf#toolbar=1&navpanes=0&scrollbar=1&view=FitH&pagemode=none"
          title="Xinge Xu resume PDF viewer"
        />
      </div>
    </div>
  );
}
