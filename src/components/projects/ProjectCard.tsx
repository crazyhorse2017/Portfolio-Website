import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "../../types/content";

export default function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <article className={`project-card project-card-${index % 2}`}>
      <Link to={`/projects/${project.slug}`} className="project-visual" aria-label={`View ${project.title} project`}>
        {project.thumbnail ? (
          <img src={project.thumbnail.src} alt={project.thumbnail.alt} loading="lazy" />
        ) : (
          <div className="project-placeholder" aria-hidden="true">
            <span className="placeholder-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="placeholder-rings"><i /><i /><i /></div>
            <span className="placeholder-word">{project.title}</span>
          </div>
        )}
        <span className="project-visual-arrow"><ArrowUpRight size={20} /></span>
      </Link>
      <div className="project-card-caption">
        <div>
          <div className="tag-row">{project.category.map((category) => <span className="text-tag" key={category}>{category}</span>)}</div>
          <h3><Link to={`/projects/${project.slug}`}>{project.title}</Link></h3>
          <p>{project.description}</p>
        </div>
        {project.featured && <span className="featured-label">Featured</span>}
      </div>
    </article>
  );
}
