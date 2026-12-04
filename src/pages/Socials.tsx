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
              {label === "Reddit" ? (
                <RedditIcon />
              ) : label === "WhatsApp" ? (
                <WhatsAppIcon />
              ) : (
                <Icon size={20} aria-hidden="true" />
              )}
            </a>
          ))}
        </nav>
      </section>
    </>
  );
}

function RedditIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m11.8 6.7 1.1-3.4 2.7.7" />
      <circle cx="16.8" cy="3.9" r="1.2" fill="currentColor" stroke="none" />
      <path d="M5.5 9.2a8.6 6.1 0 0 1 13 0c.3-.2.6-.3 1-.3.9 0 1.6.7 1.6 1.6 0 .7-.5 1.4-1.2 1.6.1.4.2.8.2 1.2 0 3-3.2 5.4-7.1 5.4s-7.1-2.4-7.1-5.4c0-.4.1-.8.2-1.2-.7-.2-1.2-.9-1.2-1.6 0-.9.7-1.6 1.6-1.6.4 0 .7.1 1 .3Z" />
      <circle cx="9.3" cy="12.3" r=".8" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="12.3" r=".8" fill="currentColor" stroke="none" />
      <path d="M9.5 15.1c.7.6 1.5.9 2.5.9s1.8-.3 2.5-.9" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3.8 20l1.2-4A8.2 8.2 0 1 1 20.2 11.7Z" />
      <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4-.1.6.7 1.3 1.7 2.3 3 2.9.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .4-.2 1.3-.8 1.8-.5.5-1.3.7-2 .6-1.2-.2-2.9-.9-4.5-2.4-1.3-1.2-2.2-2.7-2.5-3.8-.3-1 .1-2 .5-2.5Z" />
    </svg>
  );
}
