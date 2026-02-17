import { writeFile } from "node:fs/promises";
import { defaultConfig, type AppConfig } from "../config/settings.js";
import type { LinkedInCampaign } from "./content-pipeline.types.js";
import { generateCampaign } from "../tools/anthropic-client.js";
import { renderCampaignDiagrams } from "../tools/mermaid-renderer.js";
import { PublerClient } from "../tools/publer-client.js";
import { loadAllContext } from "../utils/file-loader.js";
import { logger } from "../utils/logger.js";

export interface PipelineOptions {
  dryRun?: boolean;
  startDate?: string;
  outputFile?: string;
  diagramDir?: string;
  config?: AppConfig;
}

export async function runContentPipeline(
  options: PipelineOptions = {}
): Promise<LinkedInCampaign> {
  const config = options.config ?? defaultConfig;
  const startDate = options.startDate ?? nextWeekday();
  const diagramDir = options.diagramDir ?? "./output/diagrams";

  logger.info("Starting content pipeline", {
    dryRun: options.dryRun ?? true,
    startDate,
  });

  // 1. Load context
  const context = await loadAllContext(config.content.contextDir);

  // 2-4. Generate + validate campaign via Anthropic
  const campaign = await generateCampaign(context, config);

  // 5. Render Mermaid diagrams to PNG
  const diagramPaths = await renderCampaignDiagrams(campaign.days, diagramDir);
  logger.info("Diagrams rendered", { count: diagramPaths.size, dir: diagramDir });

  // 6. Create Publer drafts with diagrams attached (unless dry-run)
  if (!options.dryRun) {
    const publer = new PublerClient(config);
    const results = await publer.createCampaignDrafts(campaign.days, startDate, diagramPaths);
    logger.info("Campaign drafts created", { posts: results.length });
  } else {
    logger.info("Dry run — skipping Publer draft creation");
  }

  // 7. Write JSON output if requested
  if (options.outputFile) {
    await writeFile(options.outputFile, JSON.stringify(campaign, null, 2), "utf-8");
    logger.info("Campaign written to file", { path: options.outputFile });
  }

  return campaign;
}

/** Returns the next weekday (Mon-Fri). Skips to Monday if tomorrow is Sat/Sun. */
function nextWeekday(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  // Skip Saturday (6) and Sunday (0)
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return d.toISOString().split("T")[0]!;
}
