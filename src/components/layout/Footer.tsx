import { Link } from "react-router-dom";
import { fillTokens, footer, navigation } from "../../content";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div className="footer-left">
          <span>{fillTokens(footer.copyrightText, { year })}</span>
          {footer.metaRight && <span className="footer-sep" aria-hidden="true">·</span>}
          {footer.metaRight && <span>{footer.metaRight}</span>}
        </div>

        <nav className="footer-nav" aria-label="Footer navigation">
          {navigation.links.map((item) => (
            <Link key={item.label} to={item.url}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
