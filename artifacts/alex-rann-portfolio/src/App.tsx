import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Route, Switch, Link, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { ArrowRight, ArrowUpRight, Maximize2, Menu, Search, X } from 'lucide-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GeometricAccent } from '@/components/GeometricAccent';
import { site } from '@/data/site';
import { projects, projectCategories, type Project } from '@/data/projects';
import { skillGroups } from '@/data/skills';
import { designAreas } from '@/data/design';
import { services } from '@/data/services';
import { about } from '@/data/about';
import { socialLinks } from '@/data/social';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Development', href: '/development' },
  { label: 'Design', href: '/design' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
];

function Meta({ title, description }: { title: string; description: string }) {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, content: string, attribute = 'content') => {
      let node = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!node) {
        node = document.createElement('meta');
        const key = selector.match(/\[(name|property)="([^"]+)"\]/);
        if (key?.[1] === 'property') node.setAttribute('property', key[2]);
        else if (key?.[2]) node.name = key[2];
        document.head.appendChild(node);
      }
      node.setAttribute(attribute, content);
    };
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:type"]', 'website');
    setMeta('meta[name="twitter:card"]', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    const configuredBase = import.meta.env.VITE_SITE_URL?.replace(/\/$/, '');
    if (configuredBase) {
      const url = `${configuredBase}${window.location.pathname}`;
      setMeta('meta[property="og:url"]', url);
      setMeta('meta[property="og:image"]', `${configuredBase}/images/alex-rann-logo.jpg`);
      setMeta('meta[name="twitter:image"]', `${configuredBase}/images/alex-rann-logo.jpg`);
      let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    }
  }, [title, description]);
  return null;
}

function Header() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location]);
  const isActive = (href: string) => href === '/' ? location === '/' : location.startsWith(href);
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Alex Rann home" data-testid="link-brand">
        <img src="/images/alex-rann-logo.jpg" width="38" height="38" alt="Alex Rann monogram" />
        <span>Alex Rann</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navItems.map((item) => <Link key={item.href} href={item.href} className={`nav-link${isActive(item.href) ? ' active' : ''}`} aria-current={isActive(item.href) ? 'page' : undefined} data-testid={`link-nav-${item.label.toLowerCase()}`}>{item.label}</Link>)}
        <Link href="/contact" className="nav-contact" data-testid="link-nav-contact">Let’s talk <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </nav>
      <button className="mobile-toggle" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)} data-testid="button-mobile-menu">
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      {open && <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map((item) => <Link key={item.href} href={item.href} className={`nav-link${isActive(item.href) ? ' active' : ''}`} aria-current={isActive(item.href) ? 'page' : undefined}>{item.label}</Link>)}
        <Link href="/contact" className="nav-contact">Let’s talk <ArrowUpRight size={14} /></Link>
      </nav>}
    </header>
  );
}

function Footer() {
  return <footer className="site-footer"><span>© {new Date().getFullYear()} Alex Rann</span><span>Web Developer &amp; UI/UX Designer · Bethesda, Maryland</span></footer>;
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="site-shell"><a href="#main-content" className="skip-link">Skip to content</a><Header /><main id="main-content">{children}</main><Footer /></div>;
}

function Eyebrow({ children }: { children: ReactNode }) { return <div className="eyebrow">{children}</div>; }

function ScreenshotViewer({
  src,
  alt,
  caption,
  imageClassName = '',
  testId,
}: {
  src: string;
  alt: string;
  caption?: string;
  imageClassName?: string;
  testId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  function closeDialog() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  return <>
    <button
      ref={triggerRef}
      type="button"
      className="image-zoom-trigger"
      onClick={() => setIsOpen(true)}
      aria-label={`Open full-screen view: ${caption || alt}`}
      data-testid={testId}
    >
      <img className={imageClassName} src={src} alt={alt} loading="lazy" />
      <span className="image-zoom-cue" aria-hidden="true"><Maximize2 size={14} /> View full screen</span>
    </button>
    <dialog
      ref={dialogRef}
      className="screenshot-dialog"
      aria-label={`Full-screen image: ${caption || alt}`}
      onClose={closeDialog}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <button className="lightbox-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close full-screen view" autoFocus>
        <X size={22} aria-hidden="true" />
      </button>
      <div className="lightbox-figure">
        <img src={src} alt={alt} loading="eager" />
        {caption && <div className="lightbox-caption">{caption}</div>}
      </div>
    </dialog>
  </>;
}

function ProjectArtwork({ project, className = '', zoomable = false }: { project: Project; className?: string; zoomable?: boolean }) {
  if (project.thumbnail && zoomable) {
    return <ScreenshotViewer
      src={project.thumbnail}
      alt={project.thumbnailAlt || `${project.title} project preview`}
      caption={project.title}
      imageClassName={`project-art-image ${className}`}
      testId={`button-expand-project-${project.slug}`}
    />;
  }
  if (project.thumbnail) return <img className={`project-art-image ${className}`} src={project.thumbnail} alt={project.thumbnailAlt || `${project.title} project preview`} loading="lazy" />;
  return <div className={`project-art ${className}`} role="img" aria-label={`${project.title} preview placeholder; a project screenshot can be added here`}>
    <div className="art-label"><span>Project preview</span><strong>{project.title}</strong></div>
    <span className="art-note">Screenshot area</span>
  </div>;
}

function ProjectLink({ project, index = '01' }: { project: Project; index?: string }) {
  return <Link href={`/projects/${project.slug}`} className="directory-item" data-testid={`link-project-${project.slug}`}>
    <span className="directory-index">{index}</span><span><h2>{project.title}</h2><p>{project.description}</p></span><ArrowUpRight className="directory-arrow" size={20} aria-hidden="true" />
  </Link>;
}

function Home() {
  const project = projects.find((item) => item.featured);
  return <Shell>
    <Meta title="Alex Rann — Web Developer & UI/UX Designer" description={site.description} />
    <div className="page-wrap">
      <section className="hero enter">
          <GeometricAccent />
        <div className="hero-kicker eyebrow">Portfolio · Bethesda, Maryland</div>
        <h1>Alex<br /><em>Rann</em></h1>
        <div className="hero-bottom">
          <p>{site.title}. {site.intro}</p>
          <div className="hero-meta"><strong>Development + design</strong>Bethesda, Maryland, USA</div>
        </div>
      </section>
      {project && <section className="section" aria-labelledby="featured-title">
        <div className="section-head"><div><Eyebrow>Selected work · 01</Eyebrow><h2 id="featured-title">A closer look</h2></div><Link href="/projects" className="text-link">All projects <ArrowRight size={15} /></Link></div>
        <div className="feature-project">
          <ProjectArtwork project={project} zoomable />
          <div className="project-copy"><Eyebrow>Featured project · Web application</Eyebrow><h3>{project.title}</h3><p>{project.description}</p><div className="tag-row">{project.category.slice(0, 3).map((category) => <span className="tag" key={category}>{category}</span>)}</div><Link href={`/projects/${project.slug}`} className="text-link">Explore the project <ArrowRight size={15} /></Link></div>
        </div>
      </section>}
    </div>
      <section className="statement"><div className="page-wrap statement-inner"><Eyebrow>Across the work</Eyebrow><p>Websites, software, developer tools, UI/UX design, and digital experiences.</p></div></section>
    <div className="page-wrap">
      <section className="section" aria-labelledby="practice-title">
        <div className="section-head"><div><Eyebrow>Practice</Eyebrow><h2 id="practice-title">Two ways in.</h2></div></div>
        <div className="capability-grid">
          <Link href="/development" className="capability"><span className="cap-number">01</span><span><h3>Development</h3><p>Websites, applications, software, and the systems that make digital products work.</p></span><ArrowUpRight className="cap-arrow" size={19} /></Link>
          <Link href="/design" className="capability"><span className="cap-number">02</span><span><h3>Interface design</h3><p>Thoughtful UI/UX design, from information structure to responsive interface details.</p></span><ArrowUpRight className="cap-arrow" size={19} /></Link>
        </div>
      </section>
      <section className="cta-band"><div><Eyebrow>Next step</Eyebrow><h2>Have a project<br />in mind?</h2></div><Link href="/contact" className="button-dark">Get in touch <ArrowUpRight size={16} /></Link></section>
    </div>
  </Shell>;
}

function Projects() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const filtered = useMemo(() => projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category.includes(category) || (category === 'Websites' && project.category.includes('Website')) || (category === 'Personal Projects' && project.category.includes(category));
    const text = `${project.title} ${project.description} ${project.category.join(' ')}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);
  return <Shell><Meta title="Projects — Alex Rann" description="Selected web development, product, and UI/UX design projects by Alex Rann." />
    <div className="page-wrap">
      <header className="page-intro"><Eyebrow>Directory · {projects.length} project{projects.length === 1 ? '' : 's'}</Eyebrow><h1>Projects</h1><p>Projects across web development, software, and interface design.</p></header>
      <section aria-label="Search and filter projects">
        <div className="directory-tools"><label className="search-box"><Search size={17} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" aria-label="Search projects" data-testid="input-project-search" /></label>
          <div className="filters" aria-label="Project categories">{projectCategories.map((item) => <button key={item} className={`filter-btn${category === item ? ' selected' : ''}`} aria-pressed={category === item} onClick={() => setCategory(item)} data-testid={`filter-${item.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`}>{item}</button>)}</div>
        </div>
        <div className="directory-list" aria-live="polite">{filtered.length ? filtered.map((project, index) => <ProjectLink project={project} index={String(index + 1).padStart(2, '0')} key={project.slug} />) : <div className="empty-note">No projects match that search. Try a different word or category.</div>}</div>
      </section>
    </div>
  </Shell>;
}

function NotFoundScreen({ title, description }: { title: string; description: string }) {
  return <Shell><Meta title={`${title} — Alex Rann`} description={description} /><div className="not-found"><Eyebrow>404 · Not found</Eyebrow><h1 className="serif">{title}</h1><p>{description}</p><Link href="/" className="text-link">Back to home <ArrowRight size={15} /></Link></div></Shell>;
}
function NotFound() { return <NotFoundScreen title="Page not found" description="The page you’re looking for isn’t here." />; }

function ProjectDetail() {
  const params = useParams<{ slug: string }>();
  const project = projects.find((item) => item.slug === params.slug);
  if (!project) return <NotFoundScreen title="Project not found" description="There isn’t a project at this address." />;
  return <Shell><Meta title={`${project.title} — Projects — Alex Rann`} description={project.description} />
    <div className="page-wrap">
      <div className="detail-top"><Link href="/projects" className="text-link">← All projects</Link><div className="eyebrow" style={{ marginTop: 32 }}>Featured project · {project.status}</div><h1>{project.title}</h1><p className="detail-summary">{project.description}</p></div>
      <div className="detail-hero"><ProjectArtwork project={project} zoomable /></div>
        <div className="detail-meta">
          {project.category.length > 0 && <div><span>Category</span><strong>{project.category.join(' · ')}</strong></div>}
          {project.role && <div><span>Role</span><strong>{project.role}</strong></div>}
          {project.status && <div><span>Status</span><strong>{project.status}</strong></div>}
          {project.technologies && project.technologies.length > 0 && <div><span>Technologies</span><strong>{project.technologies.join(' · ')}</strong></div>}
          {project.liveUrl && <div><span>Live project</span><strong><a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link">Visit {project.title} <ArrowUpRight size={14} /></a></strong></div>}
          {project.repositoryUrl && <div><span>Source</span><strong><a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" className="text-link">View repository <ArrowUpRight size={14} /></a></strong></div>}
        </div>
      {project.overview && <section className="body-copy"><Eyebrow>Overview</Eyebrow><h2>{project.title}</h2><p>{project.overview}</p></section>}
      {project.content?.filter((section) => section.heading.trim() && section.body.trim()).map((section) => <section className="body-copy" key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
        {project.gallery?.length ? <section className="project-gallery" aria-label={`${project.title} images`}>{project.gallery.map((image, index) => <figure key={image.src}><ScreenshotViewer src={image.src} alt={image.alt} caption={image.caption} testId={`button-expand-project-screenshot-${project.slug}-${index + 1}`} />{image.caption && <figcaption>{image.caption}</figcaption>}</figure>)}</section> : <div className="page-wrap" style={{ paddingBottom: 80 }}><div className="empty-note">Project imagery can be added here when original screenshots are available.</div></div>}
        {project.relatedProjects?.length ? <section className="related-projects"><Eyebrow>Related work</Eyebrow>{projects.filter((candidate) => project.relatedProjects?.includes(candidate.slug) && candidate.slug !== project.slug).map((candidate) => <ProjectLink key={candidate.slug} project={candidate} />)}</section> : null}
    </div>
  </Shell>;
}

function Development() {
  return <Shell><Meta title="Development — Alex Rann" description="Web development capabilities and technical practice of Alex Rann." /><div className="page-wrap">
    <header className="page-intro"><Eyebrow>Practice · Development</Eyebrow><h1>Development</h1><p>Languages, tools, and practices behind my development work.</p></header>
    <section className="info-layout"><div className="info-aside">Development capabilities</div><div className="info-main"><h2>Tools and technologies</h2><p>Technology details will appear here as they’re added to the portfolio. No proficiency ratings or experience claims are assumed.</p>
      {skillGroups.length ? skillGroups.map((group) => <div key={group.title}><h3>{group.title}</h3>{group.items.length > 0 && <ul className="plain-list technology-list">{group.items.map((item) => <li key={item.name}>{item.icon && <img className="technology-icon" src={item.icon} alt="" aria-hidden="true" loading="lazy" />}<span>{item.name}</span>{item.description && <span>{item.description}</span>}{item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.name} website`}>More about {item.name} <ArrowUpRight size={14} /></a>}</li>)}</ul>}</div>) : <div className="empty-note">Technology details will appear here when they’re added.</div>}
    </div></section>
  </div></Shell>;
}

function Design() {
  return <Shell><Meta title="Design — Alex Rann" description="UI/UX design practice and interface work by Alex Rann." /><div className="page-wrap">
    <header className="page-intro"><Eyebrow>Practice · Design</Eyebrow><h1>Design</h1><p>UI/UX work across interface design, experience, structure, and visual systems.</p></header>
    <section className="info-layout"><div className="info-aside">Design practice</div><div className="info-main"><h2>Design work</h2><p>Interface and UX work will be added here as projects are ready to share.</p>{designAreas.length ? <div className="design-area-list">{designAreas.map((area) => <article className="design-area" key={area.title}><h3>{area.title}</h3>{area.description && <p>{area.description}</p>}{area.image && <figure><ScreenshotViewer src={area.image} alt={area.imageAlt || `${area.title} design preview`} caption={area.caption} testId={`button-expand-design-${area.title.toLowerCase().replaceAll(' ', '-')}`} />{area.caption && <figcaption>{area.caption}</figcaption>}</figure>}{area.projectUrl && <a href={area.projectUrl} target="_blank" rel="noopener noreferrer" className="text-link">View related project <ArrowUpRight size={14} /></a>}</article>)}</div> : <div className="empty-note">Design projects and previews will appear here when they’re added.</div>}</div></section>
  </div></Shell>;
}

function Services() {
  return <Shell><Meta title="Services — Alex Rann" description="Web development and UI/UX design services offered by Alex Rann." /><div className="page-wrap">
    <header className="page-intro"><Eyebrow>Ways to work together</Eyebrow><h1>Services</h1><p>Development and design are the heart of this practice. Audits and improvements are part of the picture, too.</p></header>
    <section className="info-layout"><div className="info-aside">Areas of work</div><div className="info-main"><h2>What I can help with</h2><p>Service details can be filled in as scope and availability are defined. No packages, pricing, or guarantees are assumed.</p><ul className="plain-list">{services.map((service, index) => <li key={service.title}><span>{String(index + 1).padStart(2, '0')}　{service.title}</span>{service.description && <span>{service.description}</span>}</li>)}</ul></div></section>
  </div></Shell>;
}

function About() {
  const sections: [string, string | undefined][] = [
    ['Introduction', about.introduction], ['Background', about.background], ['Development experience', about.developmentExperience],
    ['Design philosophy', about.designPhilosophy], ['Interests', about.interests], ['Education', about.education], ['Personal interests', about.personalInterests],
  ];
  const filled = sections.filter((section): section is [string, string] => Boolean(section[1]?.trim()));
  return <Shell><Meta title="About — Alex Rann" description="About Alex Rann, a web developer and UI/UX designer based in Bethesda, Maryland." /><div className="page-wrap">
    <header className="page-intro"><Eyebrow>About · Bethesda, Maryland</Eyebrow><h1>Alex Rann</h1><p>{site.title} based in {site.location}.</p></header>
      <section className="info-layout"><div className="info-aside">A little context</div><div className="info-main">{about.portrait && <figure className="about-portrait"><img src={about.portrait} alt={about.portraitAlt || 'Portrait of Alex Rann'} loading="lazy" /></figure>}{filled.length ? filled.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>) : <section><h2>Development and design</h2><p>{site.intro}</p></section>}</div></section>
  </div></Shell>;
}

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  message: z.string().trim().min(10, 'Please add a little more detail (at least 10 characters).'),
});
type ContactValues = z.infer<typeof contactSchema>;

function Contact() {
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', message: '' },
  });
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);
  function submit(values: ContactValues) {
    setStatus('');
    if (!site.emailDestination) {
      setIsError(true);
      setStatus('Your message has not been sent. Contact delivery is not configured yet. Add an email destination or form endpoint in the site configuration before accepting messages.');
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name.trim()}`);
    const body = encodeURIComponent(`${values.message.trim()}\n\nFrom: ${values.name.trim()} (${values.email.trim()})`);
    window.location.href = `mailto:${site.emailDestination}?subject=${subject}&body=${body}`;
    setIsError(false);
    setStatus('An email draft should open in your email app. It has not been sent until you send it there.');
  }
  return <Shell><Meta title="Contact — Alex Rann" description="Contact Alex Rann about web development, UI/UX design, and digital projects." /><div className="page-wrap">
    <header className="page-intro"><Eyebrow>Contact</Eyebrow><h1>Let’s talk.</h1><p>{site.contactIntro}</p></header>
    <div className="contact-grid"><div className="contact-copy"><Eyebrow>Get in touch</Eyebrow><h2>Have a question or a project in mind?</h2><div className="contact-details"><div><span>Based in</span><strong>{site.location}</strong></div>{site.emailDestination && <div><span>Email</span><a href={`mailto:${site.emailDestination}`}>{site.emailDestination}</a></div>}{socialLinks.length > 0 && <div><span>Elsewhere</span>{socialLinks.map((link) => <a href={link.url} target="_blank" rel="noopener noreferrer" key={link.url}>{link.label} <ArrowUpRight size={13} /></a>)}</div>}</div></div>
      <Form {...form}>
        <form className="contact-form" onSubmit={form.handleSubmit(submit)} noValidate>
          <FormField control={form.control} name="name" render={({ field }) => <FormItem className="field"><FormLabel>Name</FormLabel><FormControl><Input {...field} className="portfolio-control" autoComplete="name" required data-testid="input-contact-name" /></FormControl><FormMessage className="field-error" /></FormItem>} />
          <FormField control={form.control} name="email" render={({ field }) => <FormItem className="field"><FormLabel>Email</FormLabel><FormControl><Input {...field} className="portfolio-control" type="email" autoComplete="email" required data-testid="input-contact-email" /></FormControl><FormMessage className="field-error" /></FormItem>} />
          <FormField control={form.control} name="message" render={({ field }) => <FormItem className="field"><FormLabel>Message</FormLabel><FormControl><Textarea {...field} className="portfolio-control" rows={5} minLength={10} required data-testid="input-contact-message" /></FormControl><FormMessage className="field-error" /></FormItem>} />
          {status && <div className={`form-status${isError ? ' error' : ''}`} role={isError ? 'alert' : 'status'} data-testid="status-contact-form">{status}</div>}
          <button className="button-dark" type="submit" data-testid="button-submit-contact">{site.emailDestination ? 'Prepare email' : 'Check message'} <ArrowUpRight size={16} /></button>
        </form>
      </Form>
    </div>
  </div></Shell>;
}

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/projects" component={Projects} />
    <Route path="/projects/:slug" component={ProjectDetail} />
    <Route path="/development" component={Development} />
    <Route path="/design" component={Design} />
    <Route path="/services" component={Services} />
    <Route path="/about" component={About} />
    <Route path="/contact" component={Contact} />
    <Route component={NotFound} />
  </Switch>;
}

function App() {
  return <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter>;
}

export default App;
