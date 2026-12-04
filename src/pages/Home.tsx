import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import ProjectCard from "../components/projects/ProjectCard";
import { site } from "../data/site";
import { projects } from "../data/projects";
import { developmentGroups } from "../data/development";
import { designAreas } from "../data/design";

export default function Home() {
  const featured = projects.filter((project) => project.featured);
  const populatedDevelopment = developmentGroups.filter((group) => group.items.length > 0);

  return (
    <>
      <SEO title={`${site.name} — ${site.title}`} path="/" />
      <section className="home-hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow with-rule">Portfolio · Bethesda, Maryland</div>
          <h1>Alex<br /><em>Rann</em></h1>
          <p className="hero-intro">{site.title}. My work spans web development, UI/UX design, software projects, developer tools, and digital experiences.</p>
        </div>
        <div className="hero-side">
          <div className="orbit-art" aria-hidden="true">
            <div className="orbit-line orbit-line-one" />
            <div className="orbit-line orbit-line-two" />
            <div className="orbit-core"><span /></div>
            <i className="orbit-dot orbit-dot-one" />
            <i className="orbit-dot orbit-dot-two" />
            <i className="orbit-square" />
          </div>
          <div className="hero-location"><b>Development + design</b><span>{site.location}</span></div>
        </div>
        <a className="scroll-cue" href="#selected-work"><span>Scroll to explore</span><ArrowDown size={15} /></a>
      </section>

      <section className="section-block section-work page-shell" id="selected-work">
        <div className="section-heading">
          <div><span className="eyebrow">Selected work · 01</span><h2>Projects</h2></div>
          <Link className="text-link" to="/projects">All projects <ArrowUpRight size={15} /></Link>
        </div>
        {featured.length > 0 && <div className="project-grid">{featured.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} />)}</div>}
      </section>

      <section className="statement-band">
        <div className="page-shell statement-inner">
          <span className="eyebrow">Across the work</span>
          <p>Websites, software, developer tools, UI/UX design, and digital experiences.</p>
        </div>
      </section>

      <section className="section-block practice-section page-shell">
        <div className="section-heading">
          <div><span className="eyebrow">Practice</span><h2>Two ways in.</h2></div>
        </div>
        <div className="practice-list">
          <Link to="/development" className="practice-row">
            <span className="row-number">01</span>
            <div><h3>Development</h3><p>Websites, applications, software, and the systems that make digital products work.</p></div>
            <ArrowUpRight className="row-arrow" size={18} />
          </Link>
          <Link to="/design" className="practice-row">
            <span className="row-number">02</span>
            <div><h3>Interface design</h3><p>Thoughtful UI/UX design, from information structure to responsive interface details.</p></div>
            <ArrowUpRight className="row-arrow" size={18} />
          </Link>
        </div>
      </section>

      {populatedDevelopment.length > 0 && (
        <section className="section-block capabilities-section page-shell">
          <span className="eyebrow">Development</span>
          <h2>Tools and technologies</h2>
          <div className="capability-list">{populatedDevelopment.map((group) => <p key={group.title}><b>{group.title}</b>{group.items.map((item) => item.name).join(" · ")}</p>)}</div>
        </section>
      )}
      {designAreas.length > 0 && (
        <section className="section-block design-overview page-shell">
          <div><span className="eyebrow">Design</span><h2>Interface, from first sketch to final detail.</h2></div>
          <Link className="text-link" to="/design">About design <ArrowUpRight size={15} /></Link>
        </section>
      )}
    </>
  );
}
