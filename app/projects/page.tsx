import type { Metadata } from "next";
import ProjectCard from "@/components/sections/ProjectCard";
import { portfolioRepo } from "@/lib/repositories";

const projects = await portfolioRepo.getProjects();

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected backend, cloud, and AI engineering projects built by Dev Gupta.",
};

export default function ProjectsPage() {
  return (
    <section className="px-6 py-12 md:px-12">
      
      <h1 className="text-4xl font-bold md:text-5xl">Projects</h1>
 
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <ProjectCard key={p.title} project={p} />
        ))}
      </div>

    </section>
  );
}
