import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "../components/SEO";
import { about } from "../data/about";
import { site } from "../data/site";

const sections = [
  ["Background", about.background],
  ["Development experience", about.developmentExperience],
  ["Design philosophy", about.designPhilosophy],
  ["Education", about.education],
  ["Interests", about.interests],
] as const;

export default function About() {
  const hasDetails = sections.some(([, value]) => value);
  return (
    <>
      <SEO title="About — Alex Rann" description={`About ${site.name}, ${site.title} based in ${site.location}.`} path="/about" />
      <section className="page-intro page-shell">
        <span className="eyebrow">About</span>
        <h1>A little about<br />the work.</h1>
        <p>{about.introduction || `${site.title} based in ${site.location}.`}</p>
      </section>
      <section className="about-page page-shell">
        <div className="about-aside">
          {about.portrait ? <img src={about.portrait} alt={`${site.name}`} /> : <div className="portrait-placeholder"><span>AR</span></div>}
          <span className="eyebrow">{site.location}</span>
        </div>
        <div className="about-content">
          {hasDetails ? sections.filter(([, value]) => value).map(([title, value]) => (
            <section key={title}><span className="eyebrow">{title}</span><p>{value}</p></section>
          )) : (
            <div className="about-ready"><span className="eyebrow">At a glance</span><p>{site.title} based in {site.location}.</p></div>
          )}
          <Link className="text-link" to="/contact">Get in touch <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}
