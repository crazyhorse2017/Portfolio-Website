import SEO from "../components/SEO";
import { services } from "../data/services";

export default function Services() {
  return (
    <>
      <SEO title="Services — Alex Rann" description="Development and design services offered by Alex Rann." path="/services" />
      <section className="page-intro page-shell">
        <span className="eyebrow">Services</span>
        <h1>What I can<br />help with.</h1>
        <p>Development and design, depending on the needs of the project.</p>
      </section>
      <section className="services-page page-shell">
        <div className="services-aside"><span className="eyebrow">Areas of work</span></div>
        <div className="services-main">
          <h2>Services</h2>
          <p className="services-note">Details can be worked out once scope and availability are clear. No packages, pricing, or guarantees are assumed.</p>
          <ol className="service-list">
            {services.map((service, index) => (
              <li key={service.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{service.title}</h3>{service.description && <p>{service.description}</p>}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
