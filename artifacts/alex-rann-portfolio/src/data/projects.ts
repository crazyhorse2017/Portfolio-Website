export type ProjectSection = { heading: string; body: string };
export type Project = {
  slug: string;
  title: string;
  description: string;
  category: string[];
  featured: boolean;
  status?: string;
  technologies?: string[];
  thumbnail?: string;
  thumbnailAlt?: string;
  gallery?: { src: string; alt: string; caption?: string }[];
  liveUrl?: string;
  repositoryUrl?: string;
  role?: string;
  overview?: string;
  content?: ProjectSection[];
  relatedProjects?: string[];
};

export const projects: Project[] = [
  {
    slug: 'prizm-studios',
    title: 'Prizm Studios',
    description:
      'A free color studio for web, UX, and UI designers and developers, bringing a broad set of color tools together in one platform.',
    category: ['Web Applications', 'Developer Tools', 'UI/UX Design'],
    featured: true,
    status: 'Live',
    technologies: [],
    thumbnail: '/images/projects/prizm-studios/home.png',
    thumbnailAlt:
      'Prizm Studios home screen with a featured color of the day and the headline “Every color, fully unfolded.”',
    gallery: [
      {
        src: '/images/projects/prizm-studios/home.png',
        alt: 'Prizm Studios homepage showing its color-of-the-day feature and color studio introduction.',
        caption: 'A color studio for web, UX, and UI designers and developers.',
      },
      {
        src: '/images/projects/prizm-studios/tool-index.png',
        alt: 'Prizm Studios page listing sixteen tools for making, checking, and exploring color.',
        caption: 'Sixteen color tools, grouped by what they help you do.',
      },
      {
        src: '/images/projects/prizm-studios/contrast-checker-pass.png',
        alt: 'Contrast checker showing a color pair with a 9.15 to 1 contrast ratio.',
        caption: 'Contrast evaluation with a live example.',
      },
      {
        src: '/images/projects/prizm-studios/footer.png',
        alt: 'Prizm Studios footer linking to color tools, community features, and studio settings.',
        caption: 'The platform brings its tools and community into one workspace.',
      },
      {
        src: '/images/projects/prizm-studios/palette-grader.png',
        alt: 'Palette grader with presets, readability scores, contrast measurements, and a design preview.',
        caption: 'A palette can be checked in the context of a design preview.',
      },
      {
        src: '/images/projects/prizm-studios/color-harmony.png',
        alt: 'Color harmony tool with a color wheel, monochromatic swatches, and harmony options.',
        caption: 'Explore color relationships and build harmonies.',
      },
      {
        src: '/images/projects/prizm-studios/gradient-generator.png',
        alt: 'Gradient generator showing a three-stop OKLCH gradient and a preset.',
        caption: 'An OKLCH gradient generator with reusable presets.',
      },
      {
        src: '/images/projects/prizm-studios/developer-exports.png',
        alt: 'Color export interface showing CSS custom properties, Sass variables, Tailwind, and design-token formats.',
        caption: 'Export color choices into developer and design-tool formats.',
      },
      {
        src: '/images/projects/prizm-studios/contrast-checker-review.png',
        alt: 'Contrast checker with a color preview and a table showing failing AA and AAA text contrast.',
        caption: 'A contrast review surfaces text pairs that need adjustment.',
      },
    ],
    liveUrl: 'https://prizmstudios.app/',
    overview:
      'Prizm Studios is a substantial color workspace for exploring, evaluating, and using color. It includes color conversion and harmonies, a catalog of 900+ colors, palette creation, contrast evaluation, OKLCH gradients, image color extraction, photo effects, CSS and design-token exports, community features, and developer-focused tools.',
    content: [],
  },
];

export const projectCategories = [
  'All',
  'Websites',
  'Web Applications',
  'Software Projects',
  'Developer Tools',
  'UI/UX Design',
  'Interface Concepts',
  'Experiments',
  'Open Source Projects',
  'Personal Projects',
  'Client Work',
];
