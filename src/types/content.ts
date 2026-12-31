import type { ComponentType } from "react";

export type MdxComponent = ComponentType<{ components?: Record<string, ComponentType<any>> }>;

export type MdxModule<T> = {
  frontmatter: T;
  default: MdxComponent;
};

export type ImageCropConfig = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  naturalRatio?: number;
  aspect?: string;
  size?: "full" | "large" | "medium" | "compact";
  align?: "left" | "center" | "right";
  radius?: "none" | "soft" | "rounded" | "pill";
  maxHeight?: number;
  caption?: string;
  alt?: string;
};

export type LayoutBlockItem = {
  id: string;
  visible?: boolean;
};

export type ProjectImage = {
  src: string;
  alt: string;
  caption?: string;
};

export type ProjectBadge = {
  src: string;
  alt: string;
  href: string;
};

export type PageSectionType =
  | "title"
  | "subtitle"
  | "header"
  | "subheader"
  | "body-text"
  | "rich-text"
  | "link"
  | "button"
  | "image"
  | "embed"
  | "focus-section"
  | "text-block"
  | "split-media"
  | "feature-grid"
  | "image-gallery"
  | "before-after"
  | "cta-banner"
  | "faq-list"
  | "callout"
  | "divider"
  | "spacer";

export type PageSectionWidth =
  | "contained"
  | "full"
  | "two-thirds-auto"
  | "two-thirds-left"
  | "two-thirds-right";

export type PageSectionButton = {
  label: string;
  url: string;
  variant?: "primary" | "outline" | "glass" | "link";
  openInNewTab?: boolean;
};

export type PageSectionItem = {
  title: string;
  detail?: string;
  image?: string;
  imageAlt?: string;
  linkLabel?: string;
  linkUrl?: string;
};

export type PageSectionImage = {
  src: string;
  alt?: string;
  caption?: string;
};

export type PageSection = {
  type: PageSectionType;
  enabled?: boolean;
  inCard?: boolean;
  id?: string;
  layoutWidth?: PageSectionWidth;
  padding?: "compact" | "normal" | "spacious";
  align?: "left" | "center" | "right";
  headingLevel?: "h1" | "h2" | "h3" | "h4";
  columns?: 2 | 3;
  imagePosition?: "right" | "left";
  heading?: string;
  subtitle?: string;
  body?: string;
  markdown?: string;
  attribution?: string;
  spacerSize?: "sm" | "md" | "lg";
  dividerStyle?: "faded" | "hairline";
  ctaLabel?: string;
  ctaUrl?: string;
  ctaOpenInNewTab?: boolean;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  buttons?: PageSectionButton[];
  image?: string;
  imageAlt?: string;
  imageMaxWidth?: number;
  zoomable?: boolean;
  beforeImage?: string;
  beforeLabel?: string;
  afterImage?: string;
  afterLabel?: string;
  caption?: string;
  embedUrl?: string;
  embedHeight?: number;
  items?: PageSectionItem[];
  images?: PageSectionImage[];
};

export type ProjectFrontmatter = {
  title: string;
  slug?: string;
  published?: boolean;
  featured?: boolean;
  order?: number;
  tagline?: string;
  shortDescription: string;
  description?: string;
  problem?: string;
  execution?: string;
  category?: string[];
  role?: string;
  status?: string;
  liveUrl?: string;
  liveLabel?: string;
  repositoryUrl?: string;
  thumbnail: ProjectImage;
  thumbnailCrop?: ImageCropConfig;
  layoutOrder?: Array<string | LayoutBlockItem>;
  badges?: ProjectBadge[];
  gallery?: ProjectImage[];
  highlights?: DisciplineHighlight[];
  sections?: PageSection[];
};

export type Project = ProjectFrontmatter & {
  slug: string;
  published: boolean;
  featured: boolean;
  order: number;
  Body: MdxComponent;
};

export type CustomPageFrontmatter = {
  title: string;
  slug?: string;
  published?: boolean;
  showInNav?: boolean;
  navLabel?: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  showHeader?: boolean;
  featuredImage?: string;
  featuredImageCrop?: ImageCropConfig;
  layoutOrder?: Array<string | LayoutBlockItem>;
  highlights?: DisciplineHighlight[];
  sections?: PageSection[];
};

export type CustomPage = CustomPageFrontmatter & {
  slug: string;
  published: boolean;
  Body: MdxComponent;
};

export type SiteSettings = {
  siteName: string;
  roleTitle: string;
  location: string;
  fullLocation: string;
  seoDescription: string;
  logo: string;
  favicon: string;
  ogImage: string;
};

export type SiteTheme = {
  accentColor: string;
  secondaryAccent?: string;
  surfaceCanvas: string;
  surfacePlate: string;
  inkPrimary: string;
  inkSecondary: string;
  inkOnAccent: string;
  borderColor: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  handFont: string;
  maxWidth: string;
  headerHeight: string;
  borderRadius: string;
  glassBlur?: string;
  respectReducedMotion: boolean;
};

export type NavLinkItem = {
  label: string;
  url: string;
  style?: "link" | "cta";
  openInNewTab?: boolean;
};

export type SiteNavigation = {
  brandName: string;
  showLogo: boolean;
  links: NavLinkItem[];
};

export type SiteFooter = {
  copyrightText: string;
  metaRight?: string;
};

export type HomeDiscipline = {
  id: string;
  title: string;
  summary: string;
  ctaLabel: string;
  ctaUrl: string;
  image?: string;
  imageAlt?: string;
  kind: "web-dev" | "ux-ui" | "photo-editing";
};

export type HomePageData = {
  seoTitle: string;
  seoDescription: string;
  hero: {
    headlineLines: string[];
    intro: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
  };
  disciplines: HomeDiscipline[];
  highlights?: DisciplineHighlight[];
  sections?: PageSection[];
};

export type DisciplineHighlight = {
  title: string;
  subtitle?: string;
  detail?: string;
  image?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  inCard?: boolean;
};

export type CmsGalleryMood =
  | "cyan"
  | "olive"
  | "amber"
  | "gold"
  | "teal-violet"
  | "cobalt"
  | "neon"
  | "ember"
  | "crimson"
  | "slate";

export type CmsGalleryDisplay = {
  title: string;
  category?: string;
  aspect?: "landscape" | "portrait" | "square";
  finalImage?: string;
  finalLabel?: string;
  originalImage?: string;
  originalLabel?: string;
  alt?: string;
  craftNote?: string;
  creditAuthor?: string;
  creditSource?: string;
  creditUrl?: string;
};

export type CmsGalleryRoom = {
  title: string;
  subtitle?: string;
  mood?: CmsGalleryMood;
  displays?: CmsGalleryDisplay[];
};

export type CmsGalleryFloor = {
  name: string;
  subtitle?: string;
  accent?: string;
  rooms?: CmsGalleryRoom[];
};

export type DisciplinePageData = {
  seoTitle: string;
  seoDescription: string;
  showHeader?: boolean;
  heading: string;
  intro?: string;
  adobeFontsKitId?: string;
  showFeaturedProjects?: boolean;
  highlights: DisciplineHighlight[];
  floors?: CmsGalleryFloor[];
  sections?: PageSection[];
};

export type ServiceItem = {
  title: string;
  detail?: string;
};

export type PrincipleItem = {
  title: string;
  detail: string;
};

export type PracticePageData = {
  seoTitle: string;
  seoDescription: string;
  showHeader?: boolean;
  heading: string;
  intro: string;
  services: ServiceItem[];
  principlesHeading: string;
  principles: PrincipleItem[];
  highlights?: DisciplineHighlight[];
  sections?: PageSection[];
};

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "x"
  | "instagram"
  | "reddit"
  | "facebook"
  | "whatsapp"
  | "email";

export type ContactSocialLink = {
  platform: SocialPlatform;
  label: string;
  url: string;
};

export type ContactFormMode = "custom" | "tally-embed" | "tally-link";

export type ContactPageData = {
  seoTitle: string;
  seoDescription: string;
  showHeader?: boolean;
  heading: string;
  intro: string;
  email?: string;
  socials: ContactSocialLink[];
  formMode: ContactFormMode;
  customForm: {
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitLabel: string;
    requiredNote: string;
    endpointUrl?: string;
    successTitle: string;
    successMessage: string;
    unconnectedTitle: string;
    unconnectedMessage: string;
  };
  tally: {
    url?: string;
    embedHeight: number;
    transparentBackground: boolean;
    linkHeading: string;
    linkDescription: string;
    linkButtonLabel: string;
  };
  highlights?: DisciplineHighlight[];
  sections?: PageSection[];
};

export type NotFoundPageData = {
  seoTitle: string;
  heading: string;
  description: string;
  backLabel: string;
  homeLabel: string;
};
