import type { Target } from './slots'

export { default as design } from '../../content/site/design.json'

// Which elements on this site each part of the "Design studio" changes. Every part is listed, also the ones no page
// uses yet, so its settings work as soon as one does.
export const targets: Record<Target, string> = {
  page: 'body',
  header: '.site-header',
  logo: '.site-header .brand, .brand-name',
  menu: '.glass-nav-label, .drawer-link',
  dropdown: '.nav-drawer, .mobile-drawer',
  menuButton: '.menu-toggle',
  announcement: '#sd-bar',
  backToTop: '#sd-top',
  breadcrumb: '[aria-label="Breadcrumb"] a, [aria-label="Breadcrumb"] span',
  hero: '.hero-modern, .page-header',
  section: '.cms-section, .discipline-section, .page-header, .detail-article > section',
  heading: 'h1, h2, h3, h4, h5, h6',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'main h5',
  h6: 'main h6',
  eyebrow: 'main .eyebrow',
  lead: '.page-header p, .detail-deck, .hero-modern p',
  text: 'body, main p, main li',
  paragraph: 'main p',
  muted: 'main small, .footer-meta, .site-footer p',
  caption: 'main figcaption',
  quote: 'main blockquote, .cms-callout',
  list: '.cms-rich-markdown ul, .mdx-prose ul, .mdx-prose ol',
  link: '.inline-link, .mdx-link, .back-link, .cms-standalone-link, .cms-feature-link, .cms-rich-markdown a',
  code: 'main code, main pre',
  date: 'main time',
  button: '.btn-modern, .cta-kinetic',
  buttonSecondary: '.btn-outline, .btn-glass, .cta-glass-signal',
  card: '.cms-section.is-glass, .project-feature-row, .glass-panel',
  image: '.discipline-visual img, .cms-single-image-trigger img, .cms-gallery-grid img, .detail-gallery-grid img, .project-feature-row img',
  video: 'main video, main iframe, .cms-embed-frame',
  icon: 'main svg',
  badge: 'main .badge, main .tag, .award-strip a',
  table: 'main table',
  tableHead: 'main th',
  form: 'main form',
  input: 'main input:not([type=range]), main textarea, main select',
  label: 'main label',
  divider: 'main hr, .cms-divider-hairline',
  footer: '.site-footer',
  footerHeading: 'footer h2, footer h3, footer h4',
  footerLink: '.site-footer a',
}

/** The site's own CSS variables behind each palette colour, main font and the content width. */
export const siteVars: Record<string, string[]> = {
  background: ['--surface-canvas'],
  surface: ['--surface-plate'],
  border: ['--border-hairline'],
  text: ['--ink-primary'],
  muted: ['--ink-secondary'],
  accent: ['--accent'],
  accent2: ['--accent-secondary'],
  accentText: ['--ink-on-accent'],
  fontBody: ['--font-body'],
  fontHeading: ['--font-display'],
  contentWidth: ['--max-width'],
}

/** Whether the header stays fixed to the top of the window, over the page. */
export const fixedHeader = false

/** What a palette also has to change here, for any palette and for light or dark ones. The glass panels are white by default. */
export const paletteExtras = {
  any: '',
  light: '',
  dark: ':root{--glass-bg:color-mix(in srgb,var(--surface-plate) 70%,transparent)!important;--glass-border:var(--border-hairline)!important}.project-status-note.is-not-started{color:#f87171}',
}
