import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import { designAreas } from "../data/design";

export default function Design() {
  return (
    <>
      <SEO title="Design — Alex Rann" description="UI/UX design practice and selected design work by Alex Rann." path="/design" />
      <section className="page-intro page-shell">
        <span className="eyebrow">Design</span>
        <h1>Interfaces made<br />with intention.</h1>
        <p>UI/UX design, information structure, and the details that make an interface useful.</p>
      </section>
      <section className="design-page-section page-shell">
        <div className="design-page-aside">
          <span className="eyebrow">Areas of work</span>
          <p>Design work and previews can be added as they’re ready to share.</p>
        </div>
        <div className="design-work-list">
          <h2>What I work on</h2>
          <ul>{designAreas.map((area, index) => <li key={area}><span>{String(index + 1).padStart(2, "0")}</span>{area}</li>)}</ul>
        </div>
      </section>
      <section className="design-empty-visual page-shell">
        <div className="design-empty-mark" aria-hidden="true"><span /><span /><span /></div>
        <div><span className="eyebrow">Design archive</span><p>Selected interface work will be shown here.</p></div>
        <Link className="text-link" to="/projects">Browse projects <ArrowUpRight size={15} /></Link>
      </section>
    </>
  );
}
