import FocusBands from "../components/FocusBands";
import MdxBody from "../components/MdxBody";
import SEO from "../components/SEO";
import SectionRenderer from "../components/SectionRenderer";
import { PracticeBody, practicePage } from "../content";

export default function Practice() {
  return (
    <>
      <SEO
        title={practicePage.seoTitle}
        description={practicePage.seoDescription}
        path="/practice"
      />

      {practicePage.showHeader !== false && (practicePage.heading || practicePage.intro) && (
        <section className="page-header shell practice-minimal-shell">
          {practicePage.heading && <h1>{practicePage.heading}</h1>}
          {practicePage.intro && <p className="page-deck">{practicePage.intro}</p>}
        </section>
      )}

      <section className="practice-minimal shell practice-minimal-shell" aria-label="Practice overview">
        {practicePage.services?.length > 0 && (
          <ul className="minimal-service-list">
            {practicePage.services.map((service) => (
              <li key={service.title}>
                <h2>{service.title}</h2>
                {service.detail && <p>{service.detail}</p>}
              </li>
            ))}
          </ul>
        )}

        {practicePage.principles?.length > 0 && (
          <div className="practice-principles-minimal">
            <h2>{practicePage.principlesHeading || "How I work"}</h2>
            <div className="minimal-principle-row">
              {practicePage.principles.map((item) => (
                <div key={item.title} className="minimal-principle-col">
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <FocusBands items={practicePage.highlights} ariaLabel="Focus sections" />

      <SectionRenderer sections={practicePage.sections} narrow />

      <div className="shell practice-minimal-shell page-mdx-wrap">
        <MdxBody Component={PracticeBody} />
      </div>
    </>
  );
}
