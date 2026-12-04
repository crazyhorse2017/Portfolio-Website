import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../../data/site";
import { socialLinks } from "../../data/social";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-cta">
        <div>
          <span className="eyebrow">Next step</span>
          <h2>Have a project<br />in mind?</h2>
        </div>
        <Link className="button button-dark" to="/contact">
          Get in touch <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <div className="footer-links">
          {socialLinks.map((item) => (
            <a key={item.label} href={item.url} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={12} /></a>
          ))}
          <span>{site.title} · {site.location}</span>
        </div>
      </div>
    </footer>
  );
}
