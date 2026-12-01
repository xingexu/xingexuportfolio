import Image from "next/image";
import GithubActivity from "@/components/GithubActivity";
import { LINKS, PROJECTS } from "@/app/data";

export default function Projects() {
  return (
    <div className="portfolio-page">
      <header className="portfolio-heading">
        <h1>Projects</h1>
      </header>

      <div className="project-grid">
        {PROJECTS.map(({ slug, name, desc, date, year, url, preview }, index) => (
          <article id={slug} key={slug} className="work-card portfolio-panel">
            <a
              className="work-preview"
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${name}`}
            >
              <Image
                src={preview.src}
                alt={preview.alt}
                width={preview.width}
                height={preview.height}
                preload={index === 0}
                sizes="(max-width: 700px) 92vw, (max-width: 1120px) 45vw, 520px"
              />
              <span className="work-open" aria-hidden="true">↗</span>
            </a>
            <div className="work-info">
              <div className="work-heading">
                <h2>{name}</h2>
                <time dateTime={date}>{year}</time>
              </div>
              <p>{desc}</p>
            </div>
          </article>
        ))}
      </div>

      <GithubActivity username="xingexu" profileUrl={LINKS.github} />
    </div>
  );
}
