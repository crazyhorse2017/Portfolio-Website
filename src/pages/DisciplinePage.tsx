import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import { projects } from "../content";
import type { DisciplinePageData, MdxComponent } from "../types/content";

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

      <section className="page-header shell">
        <h1>{data.heading}</h1>
        {data.intro && <p className="page-deck">{data.intro}</p>}
      </section>

      {data.showFeaturedProjects && projects.length > 0 && (
        <section className="discipline-projects shell" aria-label="Featured projects">
          {projects.map((project) => (
            <article key={project.slug} className="project-feature-row">
              <Link
                to={`/projects/${project.slug}`}
                className="glass-bezel"
                aria-label={`Read ${project.title} case study`}
              >
                <img src={project.thumbnail.src} alt={project.thumbnail.alt} />
              </Link>
              <div className="project-feature-copy">
                <h2>
                  <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                </h2>
                <p>{project.shortDescription}</p>
                <div className="project-links">
                  <Link className="btn-modern" to={`/projects/${project.slug}`}>
                    Read case study <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                  {project.liveUrl && (
                    <a
                      className="inline-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {project.liveLabel || "Live site"}{" "}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {data.highlights?.length > 0 && (
        <section className="discipline-highlights shell" aria-label="Focus areas">
          <div className="highlight-columns">
            {data.highlights.map((item) => (
              <div key={item.title} className="highlight-column">
                <h2>{item.title}</h2>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <SectionRenderer sections={data.sections} />

      <div className="shell page-mdx-wrap">
        <MdxBody Component={Body} />
      </div>
    </>
  );
}
