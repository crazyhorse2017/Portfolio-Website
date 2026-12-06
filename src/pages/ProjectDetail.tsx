import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SEO from "../components/SEO";
import Modal from "../components/ui/Modal";
import { projects } from "../data/projects";
import type { ProjectImage } from "../types/content";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug } = useParams();
  const [lightboxImage, setLightboxImage] = useState<ProjectImage | null>(null);
  const closeLightbox = useCallback(() => setLightboxImage(null), []);
  const project = projects.find((item) => item.slug === slug);
  if (!project) return <NotFound title="Project not found" />;
  const thumbnail = project.thumbnail;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    url: project.liveUrl,
    creator: { "@type": "Person", name: "Alex Rann" },
  };

  return (
    <>
      <SEO
        title={`${project.title} — Alex Rann`}
        description={project.description}
        path={`/projects/${project.slug}`}
        image={thumbnail?.src}
        structuredData={structuredData}
      />
      <article className="detail-page page-shell">
        <Link className="back-link" to="/projects"><ArrowLeft size={15} /> All projects</Link>
        <header className="detail-header">
          <div className="detail-kicker">{project.category.map((item) => <span key={item}>{item}</span>)}</div>
          <h1>{project.title}</h1>
          <p className="detail-deck">{project.description}</p>
          <div className="detail-facts">
            {project.role && <div><span className="eyebrow">Role</span><p>{project.role}</p></div>}
            {project.status && <div><span className="eyebrow">Status</span><p>{project.status}</p></div>}
            {project.technologies?.length ? <div><span className="eyebrow">Technologies</span><p>{project.technologies.join(" · ")}</p></div> : null}
            {project.liveUrl && <a className="button button-dark" href={project.liveUrl} target="_blank" rel="noreferrer">Visit live site <ArrowUpRight size={15} /></a>}
            {project.repositoryUrl && <a className="text-link" href={project.repositoryUrl} target="_blank" rel="noreferrer">Source repository <ArrowUpRight size={15} /></a>}
          </div>
          {project.badges?.length ? (
            <div className="detail-badges" aria-label="Project awards">
              {project.badges.map((badge) => (
                <a key={badge.src} href="https://launchorbit.co/prizm-studios" target="_blank" rel="noreferrer" aria-label={`${badge.alt} — view on Launch Orbit`}>
                  <img src={badge.src} alt={badge.alt} />
                </a>
              ))}
            </div>
          ) : null}
        </header>

        {thumbnail ? (
          <figure className="detail-image">
            <button type="button" className="detail-image-trigger" aria-label={`Open full-screen image: ${thumbnail.alt}`} onClick={() => setLightboxImage(thumbnail)}>
              <img src={thumbnail.src} alt={thumbnail.alt} />
            </button>
            {thumbnail.caption && <figcaption>{thumbnail.caption}</figcaption>}
          </figure>
        ) : (
          <div className="detail-placeholder" aria-label="Project imagery not supplied">
            <span className="eyebrow">Project imagery</span>
            <p>Visuals for this project can be added when they’re ready to share.</p>
          </div>
        )}

        {project.overview && <section className="detail-section"><span className="eyebrow">Overview</span><p className="detail-overview">{project.overview}</p></section>}
        {project.content?.map((section) => (
          <section className="detail-section" key={section.heading}>
            <span className="eyebrow">{section.heading}</span><p className="detail-overview">{section.body}</p>
          </section>
        ))}
        {project.gallery?.length ? (
          <section className="detail-gallery" aria-label={`${project.title} image gallery`}>
            {project.gallery.map((image) => (
              <figure key={image.src}>
                <button type="button" className="detail-gallery-trigger" aria-label={`Open full-screen image: ${image.alt}`} onClick={() => setLightboxImage(image)}>
                  <img src={image.src} alt={image.alt} loading="lazy" />
                </button>
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            ))}
          </section>
        ) : null}
        <div className="detail-next"><span className="eyebrow">More work</span><Link className="text-link" to="/projects">Return to projects <ArrowUpRight size={15} /></Link></div>
      </article>
      {lightboxImage && (
        <Modal title={`Image preview: ${lightboxImage.alt}`} variant="lightbox" onClose={closeLightbox}>
          <figure className="lightbox-figure">
            <img src={lightboxImage.src} alt={lightboxImage.alt} />
            {lightboxImage.caption && <figcaption>{lightboxImage.caption}</figcaption>}
          </figure>
        </Modal>
      )}
    </>
  );
}
