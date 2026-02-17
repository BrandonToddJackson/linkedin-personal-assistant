import { readFile } from "node:fs/promises";
import { LinkedInCampaignSchema } from "./pipelines/content-pipeline.types.js";
import { renderCampaignDiagrams } from "./tools/mermaid-renderer.js";
import { logger } from "./utils/logger.js";

async function main() {
  const raw = await readFile("./campaign.json", "utf-8");
  const campaign = LinkedInCampaignSchema.parse(JSON.parse(raw));

  logger.info("Re-rendering diagrams with hand-drawn style", { days: campaign.days.length });

  const results = await renderCampaignDiagrams(campaign.days, "./output/diagrams");
  logger.info("Done", { rendered: results.size });

  for (const [day, path] of results) {
    console.log(`  Day ${day}: ${path}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
