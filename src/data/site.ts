export const site = {
  name: "Alex Rann",
  title: "Web Developer & UI/UX Designer",
  location: "Bethesda, Maryland, USA",
  description:
    "Web development, software, and interface design by Alex Rann, a web developer and UI/UX designer in Bethesda, Maryland.",
  // Set this in production to enable canonical URLs and the XML sitemap.
  url: import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") ?? "",
  logo: "/images/alex-rann-logo.jpg",
  navigation: [
    { label: "Home", to: "/" },
    { label: "Projects", to: "/projects" },
    { label: "Development", to: "/development" },
    { label: "Design", to: "/design" },
    { label: "Services", to: "/services" },
    { label: "About", to: "/about" },
    { label: "Socials", to: "/socials" },
  ],
} as const;
