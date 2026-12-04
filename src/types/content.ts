export type ProjectImage = {
  src: string;
  alt: string;
  caption?: string;
};

export type ProjectSection = {
  heading: string;
  body: string;
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  category: string[];
  featured: boolean;
  status?: string;
  technologies?: string[];
  thumbnail?: ProjectImage;
  gallery?: ProjectImage[];
  liveUrl?: string;
  repositoryUrl?: string;
  role?: string;
  overview?: string;
  content?: ProjectSection[];
};

export type SkillGroup = {
  title: string;
  items: {
    name: string;
    description?: string;
    icon?: string;
    url?: string;
  }[];
};

export type Service = {
  title: string;
  description?: string;
};
