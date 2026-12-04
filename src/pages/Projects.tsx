import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import SEO from "../components/SEO";
import ProjectCard from "../components/projects/ProjectCard";
import CustomSelect from "../components/ui/CustomSelect";
import { projects } from "../data/projects";

export default function Projects() {
  const categories = ["All projects", ...new Set(projects.flatMap((project) => project.category))];
  const [category, setCategory] = useState("All projects");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => projects.filter((project) => {
    const matchesCategory = category === "All projects" || project.category.includes(category);
    const haystack = `${project.title} ${project.description} ${project.category.join(" ")}`.toLowerCase();
    return matchesCategory && haystack.includes(query.trim().toLowerCase());
  }), [category, query]);

  return (
    <>
      <SEO title="Projects — Alex Rann" description="Selected web development, software, and interface design projects by Alex Rann." path="/projects" />
      <section className="page-intro page-shell">
        <span className="eyebrow">Selected work</span>
        <h1>Projects</h1>
        <p>Websites, applications, software, and design work.</p>
      </section>
      <section className="projects-directory page-shell">
        <div className="directory-controls">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Search projects</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" />
            {query && <button className="search-clear" type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}
          </label>
          <CustomSelect label="Category" value={category} options={categories} onChange={setCategory} />
        </div>
        <p className="result-count" aria-live="polite">{visible.length} {visible.length === 1 ? "project" : "projects"}</p>
        {visible.length ? (
          <div className="project-grid">{visible.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}</div>
        ) : (
          <div className="empty-state"><span className="eyebrow">No matches</span><h2>Try another search.</h2><p>Change the search or category to see more projects.</p></div>
        )}
        <div className="project-note"><span className="eyebrow">More work</span><p>Additional projects will be added here as they’re ready to share.</p></div>
      </section>
    </>
  );
}
