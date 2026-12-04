import { ArrowUpRight } from "lucide-react";
import SEO from "../components/SEO";
import { developmentGroups } from "../data/development";

export default function Development() {
  const populated = developmentGroups.some((group) => group.items.length > 0);
  return (
    <>
      <SEO title="Development — Alex Rann" description="Development capabilities and technologies by Alex Rann." path="/development" />
      <section className="page-intro page-shell">
        <span className="eyebrow">Development</span>
        <h1>Building for the web<br />and beyond.</h1>
        <p>Websites, applications, software, and the systems that make digital products work.</p>
      </section>
      <section className="capabilities-page page-shell">
        <div className="capability-intro">
          <span className="eyebrow">Tools and practice</span>
          <h2>Development, shaped by the work.</h2>
        </div>
        {populated ? (
          <div className="capability-groups">
            {developmentGroups.filter((group) => group.items.length > 0).map((group) => (
              <section className="capability-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul>{group.items.map((item) => <li key={item.name}>
                  <div><span>{item.name}</span>{item.description && <p>{item.description}</p>}</div>
                  {item.url && <a href={item.url} target="_blank" rel="noreferrer" aria-label={`${item.name} details`}><ArrowUpRight size={15} /></a>}
                </li>)}</ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="quiet-empty"><p>Technology details will appear here as they’re added.</p></div>
        )}
      </section>
    </>
  );
}
