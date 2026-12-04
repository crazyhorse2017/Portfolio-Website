import type { Project } from "../types/content";

// Add projects here. Keep images in public/images/projects and provide useful alt text.
export const projects: Project[] = [
  {
    slug: "ag-accounting",
    title: "AG Accounting",
    description:
      "A professional website for tax and accounting services supporting individuals and small businesses.",
    category: ["Web Design", "Web Development", "Small Business"],
    featured: false,
    liveUrl: "https://ag-accounting.r279.workers.dev/",
    status: "Live",
    overview:
      "AG Accounting provides a clear, accessible web presence for tax and accounting services for individuals and small businesses.",
  },
  {
    slug: "midway-tire-auto-center",
    title: "Midway Tire & Auto Center",
    description:
      "A reworked website for a Rockville, Maryland tire and auto repair center.",
    category: ["Web Rework", "Web Development", "Small Business"],
    featured: false,
    liveUrl: "https://midway-tire-auto-center.r279.workers.dev/",
    status: "Live",
    role: "First paid website rework",
    overview:
      "This paid website rework gives Midway Tire & Auto Center a refreshed online presence for local tire service and auto repair customers.",
  },
  {
    slug: "prizm-studios",
    title: "Prizm Studios",
    description:
      "A free color studio for web, UX, and UI designers and developers, bringing color tools together in one place.",
    category: ["Web Application", "Developer Tools", "Design"],
    featured: true,
    liveUrl: "https://prizmstudios.app/",
    thumbnail: {
      src: "/images/projects/prizm-studios/homepage.png",
      alt: "Prizm Studios homepage with the headline “Every color, fully unfolded” and Myrtle Green featured as the color of the day.",
      caption: "Prizm Studios homepage, featuring Myrtle Green as the color of the day.",
    },
    gallery: [
      {
        src: "/images/projects/prizm-studios/homepage.png",
        alt: "Prizm Studios homepage with the headline “Every color, fully unfolded” and Myrtle Green featured as the color of the day.",
        caption: "Prizm Studios homepage, featuring Myrtle Green as the color of the day.",
      },
      {
        src: "/images/projects/prizm-studios/tools-overview.png",
        alt: "Prizm Studios overview listing sixteen tools across Make, Check, Explore, and Daily and shared categories.",
        caption: "Sixteen tools grouped by making, checking, exploring, and daily or shared features.",
      },
      {
        src: "/images/projects/prizm-studios/footer.png",
        alt: "Prizm Studios footer with links to creation tools, color exploration, community features, and studio information.",
        caption: "The footer groups links to tools, community features, studio information, and listings.",
      },
      {
        src: "/images/projects/prizm-studios/palette-maker.png",
        alt: "Palette Maker screen showing color presets, a palette grade, and an on-page design preview.",
        caption: "Palette Maker with preset palettes, an accessibility grade, and an on-page preview.",
      },
      {
        src: "/images/projects/prizm-studios/color-harmony.png",
        alt: "Color Harmony screen showing a chromatic wheel, harmony options, monochromatic swatches, and a color input.",
        caption: "Color Harmony combines a color wheel, harmony controls, and generated swatches.",
      },
      {
        src: "/images/projects/prizm-studios/gradient-generator.png",
        alt: "Gradient generator showing a purple-to-orange gradient preview, OKLCH settings, and a preset.",
        caption: "Gradient generator with an OKLCH gradient preview and preset controls.",
      },
      {
        src: "/images/projects/prizm-studios/code-exports.png",
        alt: "Export options for CSS custom properties, SCSS variables, Tailwind theme values, and W3C design tokens.",
        caption: "Color values can be exported as CSS custom properties, SCSS, Tailwind theme values, or W3C design tokens.",
      },
      {
        src: "/images/projects/prizm-studios/contrast-failing.png",
        alt: "Contrast checker showing text color #F8FAFC on background #5FDDC8, a 1.59 to 1 ratio, and failing AA and AAA results.",
        caption: "A low-contrast example shows a 1.59:1 ratio and fails both AA and AAA for body text.",
      },
    ],
    overview:
      "Prizm Studios brings color exploration and conversion, harmonies, a catalog of 900+ colors, palette tools, accessibility and contrast evaluation, OKLCH gradients, image color extraction, photo effects, and CSS and design-token exports into one platform.",
  },
];
