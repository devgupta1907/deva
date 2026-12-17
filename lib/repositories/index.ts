import type { PortfolioRepository } from "@/lib/repositories/portfolio.repository";
import { FilePortfolioRepository } from "@/lib/repositories/file.repository";
// import { DynamoPortfolioRepository } from "./dynamo.repository";

function createPortfolioRepository(): PortfolioRepository {
  if (process.env.DATA_SOURCE === "dynamodb") {
    // return new DynamoPortfolioRepository();
  }
  return new FilePortfolioRepository();
}

export const portfolioRepo: PortfolioRepository = createPortfolioRepository();