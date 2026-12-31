import { ArrowLeft, Maximize2 } from "lucide-react";
import { Fragment, useCallback, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { CroppedImage, resolveBlockOrder } from "../components/CroppedImage";
import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import Modal from "../components/ui/Modal";
import { projects, settings } from "../content";
import type { ProjectImage } from "../types/content";
import NotFound from "./NotFound";

const DEFAULT_PROJECT_ORDER = [
  "back",
  "header",
  "lead-image",
  "narrative",
  "gallery",
  "highlights",
  "sections",
  "body",
  "next",
];

export default function ProjectDetail() {
  const { slug } = useParams();
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projectIndex >= 0 ? projects[projectIndex] : undefined;

  const allImages: ProjectImage[] = useMemo(() => {
    if (!project) return [];
    const seen = new Set<string>();
    const list: ProjectImage[] = [];
    for (const img of [project.thumbnail, ...(project.gallery ?? [])]) {
      if (img?.src && !seen.has(img.src)) {
        seen.add(img.src);
        list.push(img);
      }
    }
    return list;
  }, [project]);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const prevImage = useCallback(() => {
    setLightboxIndex((curr) =>
      curr === null ? null : (curr - 1 + allImages.length) % allImages.length,
    );
  }, [allImages.length]);
  const nextImage = useCallback(() => {
    setLightboxIndex((curr) => (curr === null ? null : (curr + 1) % allImages.length));
  }, [allImages.length]);

  if (!project) return <NotFound title="Project not found." />;

  const nextProject = projects.length > 1 ? projects[(projectIndex + 1) % projects.length] : null;
  const activeImage = lightboxIndex !== null ? allImages[lightboxIndex] : null;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description || project.shortDescription,
    url: project.liveUrl,
    creator: { "@type": "Person", name: settings.siteName },
  };

  const order = resolveBlockOrder(project.layoutOrder, DEFAULT_PROJECT_ORDER);
  const leadCaption = project.thumbnailCrop?.caption?.trim() || project.thumbnail.caption;

  const blocks: Record<string, ReactNode> = {
    back: (
      <div className="shell">
        <Link className="back-link" to="/web-dev">
          <ArrowLeft size={15} aria-hidden="true" /> Web Dev
        </Link>
      </div>
    ),
    header: (
      <div className="shell">
        <header className="detail-header">
          <h1>{project.title}</h1>
          <p className="detail-deck">{project.description || project.shortDescription}</p>

          <dl className="detail-specs">
            {project.role && (
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
            )}
            {project.status && (
              <div>
                <dt>Status</dt>
                <dd
                  className={
                    project.status.trim().toLowerCase() === "complete" ||
                    project.status.trim().toLowerCase() === "live"
                      ? "project-status-note is-complete"
                      : project.status.trim().toLowerCase() === "not started"
                        ? "project-status-note is-not-started"
                        : "project-status-note is-in-progress"
                  }
                >
                  {project.status}
                </dd>
              </div>
            )}
            {project.category?.length ? (
              <div>
                <dt>Focus</dt>
                <dd>{project.category.join(", ")}</dd>
              </div>
            ) : null}
            {project.liveUrl && (
              <div>
                <dt>Live site</dt>
                <dd>
                  <a className="inline-link" href={project.liveUrl} target="_blank" rel="noreferrer">
                    {project.liveLabel ||
                      project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </a>
                </dd>
              </div>
            )}
            {project.repositoryUrl && (
              <div>
                <dt>Source</dt>
                <dd>
                  <a
                    className="inline-link"
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Repository
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {project.badges?.length ? (
            <div className="award-strip" aria-label="Project awards">
              {project.badges.map((badge) => (
                <a
                  key={badge.src}
                  href={badge.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${badge.alt} — view award`}
                >
                  <img src={badge.src} alt={badge.alt} height={64} />
                </a>
              ))}
            </div>
          ) : null}
        </header>
      </div>
    ),
    "lead-image": project.thumbnail?.src ? (
      <div className="shell">
        <figure className="detail-lead-figure">
          <button
            type="button"
            className="figure-trigger"
            aria-label={`Open full-screen image: ${project.thumbnailCrop?.alt || project.thumbnail.alt}`}
            onClick={() => setLightboxIndex(0)}
          >
            <CroppedImage
              src={project.thumbnail.src}
              crop={project.thumbnailCrop}
              defaultAlt={project.thumbnail.alt}
            />
            <span className="zoom-hint" aria-hidden="true">
              <Maximize2 size={14} /> Zoom
            </span>
          </button>
          {leadCaption && <figcaption>{leadCaption}</figcaption>}
        </figure>
      </div>
    ) : null,
    narrative:
      project.problem || project.execution ? (
        <div className="shell">
          <section className="detail-narrative" aria-label="Problem and execution">
            {project.problem && (
              <div className="narrative-col">
                <h2>Problem</h2>
                <p>{project.problem}</p>
              </div>
            )}
            {project.execution && (
              <div className="narrative-col">
                <h2>What I built</h2>
                <p>{project.execution}</p>
              </div>
            )}
          </section>
        </div>
      ) : null,
    gallery:
      allImages.length > 1 ? (
        <div className="shell">
          <section className="detail-gallery-section" aria-label={`${project.title} screens`}>
            <h2 className="gallery-heading">Screenshots</h2>
            <div className="detail-gallery-grid">
              {allImages.slice(1).map((image, idx) => (
                <figure key={image.src} className="gallery-plate">
                  <button
                    type="button"
                    className="figure-trigger"
                    aria-label={`Open full-screen image: ${image.alt}`}
                    onClick={() => setLightboxIndex(idx + 1)}
                  >
                    <img src={image.src} alt={image.alt} loading="lazy" />
                    <span className="zoom-hint" aria-hidden="true">
                      <Maximize2 size={14} /> Zoom
                    </span>
                  </button>
                  {image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        </div>
      ) : null,
    highlights: <FocusBands items={project.highlights} ariaLabel="Focus sections" />,
    sections: <SectionRenderer sections={project.sections} />,
    body: (
      <div className="shell detail-mdx-wrap">
        <MdxBody Component={project.Body} />
      </div>
    ),
    next: nextProject ? (
      <div className="shell">
        <nav className="detail-next-bar" aria-label="Next project">
          <Link className="detail-next-link" to={`/projects/${nextProject.slug}`}>
            <span>{nextProject.title}</span>
          </Link>
        </nav>
      </div>
    ) : null,
  };

  return (
    <>
      <SEO
        title={`${project.title} — ${settings.siteName}`}
        description={project.description || project.shortDescription}
        path={`/projects/${project.slug}`}
        image={project.thumbnail.src}
        structuredData={structuredData}
      />

      <article className="detail-article">
        {order.map((id) => (
          <Fragment key={id}>{blocks[id]}</Fragment>
        ))}
      </article>

      {activeImage && lightboxIndex !== null && (
        <Modal
          title={`Image preview: ${activeImage.alt}`}
          variant="lightbox"
          onClose={closeLightbox}
          onPrev={allImages.length > 1 ? prevImage : undefined}
          onNext={allImages.length > 1 ? nextImage : undefined}
          counter={`${String(lightboxIndex + 1).padStart(2, "0")} / ${String(allImages.length).padStart(2, "0")}`}
        >
          <figure className="lightbox-figure">
            <img src={activeImage.src} alt={activeImage.alt} />
            {activeImage.caption && <figcaption>{activeImage.caption}</figcaption>}
          </figure>
        </Modal>
      )}
    </>
  );
}
