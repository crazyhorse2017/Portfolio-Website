export type DesignArea = {
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  caption?: string;
  projectUrl?: string;
};

// Add real work, descriptions, previews, and links to these editable areas.
export const designAreas: DesignArea[] = [
  { title: 'Interface design' },
  { title: 'User experience' },
  { title: 'Information architecture' },
  { title: 'Wireframes' },
  { title: 'Prototypes' },
  { title: 'Design systems' },
  { title: 'Typography' },
  { title: 'Color theory' },
  { title: 'Layout composition' },
  { title: 'Responsive design' },
  { title: 'Accessibility' },
  { title: 'Design experiments' },
];
