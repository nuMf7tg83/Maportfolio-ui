// All editable site content. Replace every "TODO:" before sharing the link.
// Leave an optional field out (or a list empty) and it is not rendered.

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  about: string;
  location?: string;
  githubUrl: string;
  linkedinUrl: string;
  email?: string;
  /** e.g. "/resume.pdf" after adding public/resume.pdf */
  resumePath?: string;
}

export interface CurrentWorkItem {
  title: string;
  summary: string;
  status: string;
  tech: string[];
  url?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Project {
  title: string;
  problem: string;
  solution: string;
  outcome?: string;
  tech: string[];
  repoUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export interface Job {
  company: string;
  role: string;
  start: string;
  end?: string;
  highlights: string[];
}

export const profile: Profile = {
  name: 'TODO: Your Name',
  title: 'TODO: Your title, e.g. Cloud Engineer',
  tagline: 'TODO: One sentence on what you do.',
  about: 'TODO: A short paragraph about your background and interests.',
  githubUrl: 'https://github.com/nuMf7tg83',
  linkedinUrl: '', // TODO: add your LinkedIn profile URL
};

export const currentWork: CurrentWorkItem[] = [
  {
    title: 'TODO: What you are working on',
    summary: 'TODO: A sentence or two about it.',
    status: 'TODO: Status',
    tech: [],
  },
];

export const skills: SkillGroup[] = [
  { category: 'Cloud', items: ['TODO:'] },
  { category: 'Languages', items: ['TODO:'] },
  { category: 'Infrastructure as Code / CI/CD', items: ['TODO:'] },
  { category: 'Data', items: ['TODO:'] },
  { category: 'Tools', items: ['TODO:'] },
];

export const projects: Project[] = [
  {
    title: 'This website',
    problem: 'Show skills and current work online for close to no hosting cost.',
    solution:
      'A static Astro site in a private S3 bucket, served through CloudFront, defined in CloudFormation and deployed by GitHub Actions using OIDC instead of stored keys.',
    tech: ['Astro', 'TypeScript', 'S3', 'CloudFront', 'CloudFormation', 'GitHub Actions'],
    repoUrl: 'https://github.com/nuMf7tg83/Maportfolio-ui',
    featured: true,
  },
];

export const experience: Job[] = [
  {
    company: 'TODO: Company',
    role: 'TODO: Role',
    start: 'TODO: Start',
    highlights: ['TODO: Something you did there.'],
  },
];
