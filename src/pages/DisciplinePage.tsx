import { Link } from "react-router-dom";
import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import { projects } from "../content";
import type { DisciplinePageData, MdxComponent } from "../types/content";

function statusClassName(status: string | undefined): string {
  const normalized = (status ?? "").trim().toLowerCase();
  if (normalized === "complete" || normalized === "live") return "project-status-note is-complete";
  if (normalized === "not started") return "project-status-note is-not-started";
  return "project-status-note is-in-progress";
}

export default function DisciplinePage({
  data,
  Body,
  path,
}: {
  data: DisciplinePageData;
  Body: MdxComponent;
  path: string;
}) {
  return (
    <>
      <SEO title={data.seoTitle} description={data.seoDescription} path={path} />

      {data.showHeader !== false && (data.heading || data.intro) && (
        <section className="page-header shell">
          {data.heading && <h1>{data.heading}</h1>}
          {data.intro && <p className="page-deck">{data.intro}</p>}
        </section>
      )}

      {data.showFeaturedProjects && projects.length > 0 && (
        <section className="discipline-projects shell" aria-label="Featured projects">
          {projects.map((project) => (
            <article key={project.slug} className="project-feature-row">
              <Link
                to={`/projects/${project.slug}`}
                className="glass-bezel"
                aria-label={`View ${project.title}`}
              >
                <img src={project.thumbnail.src} alt={project.thumbnail.alt} />
              </Link>
              <div className="project-feature-copy">
                <div className="project-title-group">
                  <h2>
                    <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                  </h2>
                  {project.status?.trim() && (
                    <span
                      className={statusClassName(project.status)}
                      data-status={project.status.trim().toLowerCase()}
                    >
                      {project.status}
                    </span>
                  )}
                </div>
                <p>{project.shortDescription}</p>
                <div className="project-links">
                  <Link className="btn-modern" to={`/projects/${project.slug}`}>
                    View project
                  </Link>
                  {project.liveUrl && (
                    <a
                      className="inline-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {project.liveLabel || "Live site"}
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <FocusBands items={data.highlights} ariaLabel="Focus areas" />

      <SectionRenderer sections={data.sections} />

      <div className="shell page-mdx-wrap">
        <MdxBody Component={Body} />
      </div>
    </>
  );
}
