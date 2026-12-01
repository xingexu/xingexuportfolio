import type { Metadata } from "next";
import AsciiWordmark from "@/components/AsciiWordmark";
import { TransitionLink as Link } from "@/components/PageTransitions";
import { renderNightField } from "@/lib/midnight-ascii";
import { PROJECTS } from "../data";
import "./midnight.css";

export const metadata: Metadata = {
  title: "ZINGER",
  alternates: { canonical: "/home" },
  openGraph: { url: "/home" },
};

const field = renderNightField();

const projectArt: Record<string, string> = {
  PhotoGit: [
    "     +--*-----*-----*",
    "    /    \\           ",
    "*--*      *---*      ",
    "    \\   /           ",
    "     *-*             ",
  ].join("\n"),
  Drift: [
    " [·················] ",
    "     |      |        ",
    "   | |    | |   |    ",
    " | | |  | | | | |    ",
    " +----------------   ",
  ].join("\n"),
};

export default function Page() {
  return (
    <div className="midnight-home">
      <section className="midnight-stage" aria-labelledby="home-title">
        <div className="midnight-stage__world" aria-hidden="true">
          <pre className="midnight-stage__stars">{field.stars}</pre>
          <pre className="midnight-stage__ridge">{field.skyline}</pre>
          <pre className="midnight-stage__ground">{field.foreground}</pre>
        </div>
        <div className="midnight-stage__frame" aria-hidden="true" />
        <div className="midnight-stage__identity">
          <p className="midnight-stage__credit" id="home-title"><span aria-hidden="true">[</span> Xinge Xu <span aria-hidden="true">]</span></p>
          <AsciiWordmark />
          <p className="midnight-stage__chinese" lang="zh-Hans">徐新格</p>
          <div className="midnight-stage__intro">
            <p>Full-stack software developer</p>
            <p>Western Computer Science + Ivey AEO ’31</p>
          </div>
          <a className="midnight-stage__action" href="#work">Explore work <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <div className="midnight-home__content">
        <section id="work" className="midnight-work" aria-labelledby="work-title">
          <div className="midnight-work__heading">
            <h2 id="work-title">Selected work</h2>
            <Link href="/projects">All projects <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="midnight-work__grid">
            {PROJECTS.map(project => (
              <Link className="midnight-work__card" key={project.name} href={`/projects#${project.name.toLowerCase()}`}>
                <pre aria-hidden="true">{projectArt[project.name] ?? "[ + ]"}</pre>
                <div className="midnight-work__copy">
                  <h3>{project.name}</h3>
                  <p>{project.desc}</p>
                </div>
                <span className="midnight-work__arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
