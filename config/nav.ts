export const navItems = [
  { label: "Main", href: "/" },
  { label: "Me", href: "/me" },
  { label: "Projects", href: "/projects" },
];

export const hero = {
  name: "Dev",
  headline: "I build APIs and AI tools.",
  subline: ["Developer at Just Apps", "BS Data Science @ IIT Madras"],
  image: "/deva.webp",
};

export const socials = [
  { name: "Instagram", href: "https://www.instagram.com/devgupta1608_/" },
  { name: "GitHub", href: "https://github.com/devgupta1907" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/devgupta1926/" },
  { name: "Email", href: "mailto:dev.gupta@bookkeeperapp.net" },
];


export type Project = {
  title: string;
  description: string;
  video?: string;
};

export const projects: Project[] = [
  {
    title: "Anna Banking Service",
    description: "Built a Java-based banking application using JDBC to eciently manage and process banking operations.",
    video: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1",
  },
  {
    title: "MadyPro Household Services",
    description: "A multi-user application that enable customers to seamlessly book services offered by skilled professionals.",
    video: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1",
  },
  {
    title: "CrimeCast : Forecasting Crime Categories",
    description: "A machine learning classification problem where the objective was to develop a model that predicts crime categories.",
  },
];
