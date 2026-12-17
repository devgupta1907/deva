import Hero from "@/components/sections/Hero";
import ProjectCard from "@/components/sections/ProjectCard";
import { navItems } from "@/config/nav";
import Link from "next/link";
import { portfolioRepo } from "@/lib/repositories";

const projects = await portfolioRepo.getProjects();

export default function Home() {
  const featuredProjects = projects.filter((p) => p.featured);
  const projectsHref = navItems.find((item) => item.label === "Projects")?.href || "/projects";

  return (
    <main>
      <Hero />
      
      <section className="px-6 py-12 md:px-12">
        <h2 className="text-4xl font-bold md:text-5xl">Projects</h2>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link 
            href={projectsHref}
            className="rounded-xl bg-surface px-8 py-3 font-medium text-white/90 shadow-neu-raised transition-all hover:text-white active:shadow-neu-inset"
          >
            View All Projects
          </Link>
        </div>
      </section>

    </main>
  );
}