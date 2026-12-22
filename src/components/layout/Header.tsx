import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation } from "react-router-dom";
import { navigation, settings } from "../../content";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const renderLinks = (isDrawer: boolean) =>
    navigation.links.map((item) => {
      const isExternal = /^https?:\/\//i.test(item.url) || item.openInNewTab;
      const isCta = item.style === "cta";
      if (isExternal) {
        return (
          <a
            key={item.label}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className={`${isDrawer ? "drawer-link" : "nav-link"}${isCta ? " nav-cta" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            <span>{item.label}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        );
      }
      return (
        <NavLink
          key={item.label}
          to={item.url}
          className={({ isActive }) =>
            `${isDrawer ? "drawer-link" : "nav-link"}${isCta ? " nav-cta" : ""}${
              isActive ? " is-active" : ""
            }`
          }
          onClick={() => setMenuOpen(false)}
        >
          <span>{item.label}</span>
          {isCta && <ArrowUpRight size={15} aria-hidden="true" />}
        </NavLink>
      );
    });

  return (
    <>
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
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className="primary-nav" aria-label="Main navigation">
            {renderLinks(false)}
          </nav>
        </div>
      </header>

      {menuOpen &&
        createPortal(
          <>
            <div
              className="mobile-nav-scrim"
              aria-hidden="true"
              onMouseDown={() => setMenuOpen(false)}
            />
            <nav
              id="mobile-navigation-drawer"
              className="mobile-nav-drawer"
              aria-label="Mobile navigation"
            >
              {renderLinks(true)}
            </nav>
          </>,
          document.body,
        )}
    </>
  );
}
