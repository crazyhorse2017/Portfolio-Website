export type Technology = {
  name: string;
  icon?: string;
  description?: string;
  url?: string;
};

export type SkillGroup = { title: string; items: Technology[] };

// Add, remove, or reorder technologies within these editable groups.
export const skillGroups: SkillGroup[] = [
  { title: 'Programming languages', items: [] },
  { title: 'Frontend technologies', items: [] },
  { title: 'Backend technologies', items: [] },
  { title: 'Frameworks and libraries', items: [] },
  { title: 'Infrastructure and deployment', items: [] },
  { title: 'Development practices', items: [] },
  { title: 'Tools and software', items: [] },
];
