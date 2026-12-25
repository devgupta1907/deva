export type Social = {
  name: string;
  href: string;
};

export type Education = {
  degree: string;
  institution: string;
};

export type Profile = {
  name: string;
  role: string;
  company: string;
  location: string;
  education: Education;
  tagline: string;
  bio: string[];
  socials: Social[];
};

export type Project = {
  title: string;
  description: string;
  video?: string;
  featured?: boolean;
  kind?: "professional" | "personal";
};

export type StackGroup = {
  category: string;
  items: string[];
};

export type PortfolioData = {
  profile: Profile;
  techStack: StackGroup[];
  projects: Project[];
};
