import type { Metadata } from "next";
import ProjectCard from "@/components/sections/ProjectCard";
import { portfolioRepo } from "@/lib/repositories";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected backend, cloud, and AI engineering projects built by Dev Gupta.",
};

export default async function ProjectsPage() {
  const projects = await portfolioRepo.getProjects();

  const professionalWork = projects.filter((p) => p.kind === "professional");
  const personalProjects = projects.filter((p) => p.kind !== "professional");

  return (
    <section className="px-6 py-12 md:px-12">
      <h1 className="text-4xl font-bold md:text-5xl">Projects</h1>

      {professionalWork.length > 0 && (
        <div className="mt-10">
          <div className="mb-6 flex items-center gap-3">
            <h2 className="font-mono text-sm uppercase tracking-wider text-brand-purple">
              Professional Work
            </h2>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {professionalWork.map((p) => (
              <ProjectCard key={p.title} project={p} />
            ))}
          </div>
        </div>
      )}

      {personalProjects.length > 0 && (
        <div className="mt-14">
          <div className="mb-6 flex items-center gap-3">
            <h2 className="font-mono text-sm uppercase tracking-wider text-white/55">
              Personal & Academic Projects
            </h2>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {personalProjects.map((p) => (
              <ProjectCard key={p.title} project={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}