import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { PortfolioRepository } from "./portfolio.repository";
import type { PortfolioData } from "@/lib/domain/types";

const DATA_PATH = join(process.cwd(), "data/portfolio.json");

export class FilePortfolioRepository implements PortfolioRepository {
  private cache: PortfolioData | null = null;

  private async load(): Promise<PortfolioData> {
    if (this.cache && process.env.NODE_ENV === "production") {
      return this.cache;
    }
    const raw = await readFile(DATA_PATH, "utf-8");
    this.cache = JSON.parse(raw) as PortfolioData;
    return this.cache;
  }

  async getProfile() {
    return (await this.load()).profile;
  }

  async getSocials() {
    return (await this.load()).profile.socials;
  }

  async getProjects(filter?: { tech?: string }) {
    const { projects } = await this.load();
    if (!filter?.tech) return projects;
    const q = filter.tech.toLowerCase();
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  async getStack(category?: string) {
    const { techStack } = await this.load();
    if (!category) return techStack;
    const q = category.toLowerCase();
    return techStack.filter((g) => g.category.toLowerCase().includes(q));
  }
}