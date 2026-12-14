export const baseUrl = "https://deva.amplify.app";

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
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "Anna Banking Service",
    description: "Built a Java-based banking application using JDBC to eciently manage and process banking operations.",
    video: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1",
    featured: true
  },
  {
    title: "MadyPro Household Services",
    description: "A multi-user application that enable customers to seamlessly book services offered by skilled professionals.",
    video: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1",
    featured: true

  },
  {
    title: "CrimeCast : Forecasting Crime Categories",
    description: "A machine learning classification problem where the objective was to develop a model that predicts crime categories.",
    featured: true
  },
  {
    title: "Reducing Stock Wastage & Increasing Profitability of a Sweets Shop - Business Data Analysis",
    description: "An independent research project in which I reached out to a business, identified key issues, collected & cleaned the data, analyzed it, and provided novel insights to the stakeholder.",
    featured: false
  },
];


export type StackGroup = {
  category: string;
  items: string[];
};

export const techStack: StackGroup[] = [
  {
    category: "Languages & Runtimes",
    items: ["Python", "Java", "C", "SQL", "Node.js"],
  },
  {
    category: "Backend & Web",
    items: [
      "FastAPI",
      "Flask",
      "Express",
      "Vue.js",
      "REST APIs",
      "Queue Processing",
    ],
  },
  {
    category: "AI & Machine Learning",
    items: [
      "LangChain",
      "RAG Pipelines",
      "Scikit-learn",
      "Pandas",
      "NumPy",
      "Matplotlib",
    ],
  },
  {
    category: "Cloud & Infrastructure",
    items: [
      "AWS (EC2, S3, RDS, Lambda, SQS, Amplify, IAM)",
      "GCP (Compute Engine, Cloud Storage, Cloud Run functions, Apache Clusters, IAM)",
      "Nginx",
      "GitHub",
    ],
  },
];
