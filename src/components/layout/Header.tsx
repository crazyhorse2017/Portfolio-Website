import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { navigation, settings } from "../../content";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link
          className="brand"
          to="/"
          aria-label={`${navigation.brandName || settings.siteName}, home`}
          onClick={() => setMenuOpen(false)}
        >
          {navigation.showLogo !== false && settings.logo && (
            <img src={settings.logo} alt="" className="brand-mark" width={30} height={30} />
          )}
          <span className="brand-name">{navigation.brandName || settings.siteName}</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        <nav
          id="primary-navigation"
          className={`primary-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Main navigation"
        >
          {navigation.links.map((item) => {
            const isExternal = /^https?:\/\//i.test(item.url) || item.openInNewTab;
            const isCta = item.style === "cta";
            if (isExternal) {
              return (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`nav-link${isCta ? " nav-cta" : ""}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              );
            }
            return (
              <NavLink
                key={item.label}
                to={item.url}
                className={({ isActive }) =>
                  `nav-link${isCta ? " nav-cta" : ""}${isActive ? " is-active" : ""}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
                {isCta && <ArrowUpRight size={14} aria-hidden="true" />}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
