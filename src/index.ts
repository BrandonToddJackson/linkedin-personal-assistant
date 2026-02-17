import { readFile, access } from "node:fs/promises";
import { join } from "node:path";
import { runContentPipeline } from "./pipelines/content-pipeline.js";
import { LinkedInCampaignSchema } from "./pipelines/content-pipeline.types.js";
import { PublerClient } from "./tools/publer-client.js";
import { logger } from "./utils/logger.js";

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  const command = args[0] ?? "generate";

  let startDate: string | undefined;
  let outputFile: string | undefined;
  let inputFile: string | undefined;
  let dayNumber: number | undefined;
  let dryRun = command !== "schedule";

  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--start-date" && args[i + 1]) {
      startDate = args[++i];
    } else if (args[i] === "--output" && args[i + 1]) {
      outputFile = args[++i];
    } else if (args[i] === "--input" && args[i + 1]) {
      inputFile = args[++i];
    } else if (args[i] === "--day" && args[i + 1]) {
      dayNumber = parseInt(args[++i]!, 10);
    } else if (args[i] === "--dry-run") {
      dryRun = true;
    }
  }

  // Default output file for generate command
  if (command === "generate" && !outputFile) {
    outputFile = "campaign.json";
  }

  return { command, startDate, outputFile, inputFile, dayNumber, dryRun };
}

async function main() {
  const { command, startDate, outputFile, inputFile, dayNumber, dryRun } = parseArgs(process.argv);

  if (!["generate", "schedule", "publish"].includes(command)) {
    console.log(`Usage:
  npx tsx src/index.ts generate [--output file.json] [--start-date YYYY-MM-DD]
  npx tsx src/index.ts schedule --start-date YYYY-MM-DD [--output file.json]
  npx tsx src/index.ts publish --input campaign.json --start-date YYYY-MM-DD [--day N]

Commands:
  generate   Generate campaign content + render diagrams (dry-run, no Publer)
  schedule   Generate + render diagrams + create Publer drafts for review
  publish    Push existing campaign.json + diagrams to Publer as drafts

Options:
  --start-date   Start date for the campaign (default: tomorrow)
  --output       Write campaign JSON to file (default: campaign.json for generate)
  --input        Path to existing campaign.json (required for publish)
  --day          Only publish a single day (1-5) instead of all 5
  --dry-run      Skip Publer scheduling even with schedule command`);
    process.exit(0);
  }

  try {
    if (command === "publish") {
      const campaignFile = inputFile ?? "campaign.json";
      const raw = await readFile(campaignFile, "utf-8");
      const campaign = LinkedInCampaignSchema.parse(JSON.parse(raw));

      const publishStartDate = startDate ?? new Date().toISOString().split("T")[0]!;
      const diagramDir = "./output/diagrams";

      // Build diagram path map from existing PNGs
      const diagramPaths = new Map<number, string>();
      for (const day of campaign.days) {
        const pngPath = join(diagramDir, `day-${day.dayNumber}.png`);
        try {
          await access(pngPath);
          diagramPaths.set(day.dayNumber, pngPath);
        } catch {
          logger.warn("No diagram PNG found for day", { day: day.dayNumber, path: pngPath });
        }
      }

      // Filter to single day if --day flag provided
      const daysToPublish = dayNumber
        ? campaign.days.filter((d) => d.dayNumber === dayNumber)
        : campaign.days;

      if (daysToPublish.length === 0) {
        console.error(`No day ${dayNumber} found in campaign.`);
        process.exit(1);
      }

      const publer = new PublerClient();
      const results = await publer.createCampaignDrafts(daysToPublish, publishStartDate, diagramPaths);

      console.log(`\nPubler drafts created:`);
      for (const r of results) {
        console.log(`  Day ${r.day}: ${r.state} — scheduled ${r.scheduledAt} (post ID: ${r.postId})`);
      }
      console.log(`\nReview and approve in Publer before publishing.`);
    } else {
      const campaign = await runContentPipeline({
        dryRun,
        startDate,
        outputFile,
      });

      console.log(`\nCampaign generated successfully.`);
      console.log(`  Anchor: ${campaign.anchor}`);
      console.log(`  Signal Score: ${campaign.signalScore.total}/25`);
      console.log(`  Days: ${campaign.days.length}`);
      if (outputFile) {
        console.log(`  Output: ${outputFile}`);
      }
      console.log(`  Diagrams: ./output/diagrams/`);
      if (!dryRun) {
        console.log(`  Status: Drafts created in Publer starting ${startDate} (review before publishing)`);
      }
    }
  } catch (error) {
    logger.error("Pipeline failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
}

main();
