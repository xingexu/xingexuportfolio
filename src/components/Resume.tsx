import { TransitionLink as Link } from "@/components/PageTransitions";

export default function Resume() {
  return (
    <div className="portfolio-page resume-page">
      <header className="portfolio-heading resume-heading">
        <div>
          <h1>Résumé</h1>
          <p>Xinge Xu</p>
        </div>
        <div className="document-actions">
          <Link href="/resume/editor" className="glass-button glass-button-primary">
            View PDF <span aria-hidden="true">↗</span>
          </Link>
          <a href="/resume/resume.pdf" download="Xinge-Xu-Resume.pdf" className="glass-button">
            Download <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>
      <div className="resume-frame portfolio-panel">
        <iframe
          className="resume-preview"
          src="/resume/resume.pdf#toolbar=0&navpanes=0&scrollbar=0&view=FitH&pagemode=none"
          title="Xinge Xu’s résumé"
          tabIndex={-1}
        />
        <Link
          href="/resume/editor"
          className="resume-preview-hit-area"
          aria-label="Open Xinge Xu’s résumé in the full PDF viewer"
        />
      </div>
    </div>
  );
}
