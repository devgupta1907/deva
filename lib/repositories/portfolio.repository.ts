import type { Profile, Social, Project, StackGroup } from "@/lib/domain/types";

export interface PortfolioRepository {
  getProfile(): Promise<Profile>;
  getSocials(): Promise<Social[]>;
  getProjects(filter?: { tech?: string }): Promise<Project[]>;
  getStack(category?: string): Promise<StackGroup[]>;
}