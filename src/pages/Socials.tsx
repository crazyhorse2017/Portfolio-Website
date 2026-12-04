import SEO from "../components/SEO";
import { socialLinks } from "../data/social";

export default function Socials() {
  return (
    <>
      <SEO title="Socials — Alex Rann" description="Find Alex Rann on social media." path="/socials" />
      <section className="socials-page page-shell">
        <span className="eyebrow">Socials</span>
        <h1>Find me elsewhere.</h1>
        <nav className="social-icon-links" aria-label="Social media">
          {socialLinks.map(({ label, url, icon: Icon }) => (
            <a
              className="social-icon-link"
              href={url}
              key={label}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              title={label}
            >
              <Icon size={20} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </section>
    </>
  );
}
