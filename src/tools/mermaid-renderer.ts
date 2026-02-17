import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { LinkedInDay } from "../pipelines/content-pipeline.types.js";
import { logger } from "../utils/logger.js";

const execFileAsync = promisify(execFile);

const DEFAULT_MERMAID_CONFIG = {
  theme: "base",
  themeVariables: {
    fontSize: "22px",
    fontFamily: "Inter, Helvetica, Arial, sans-serif",
    primaryColor: "#ffffff",
    primaryBorderColor: "#222222",
    primaryTextColor: "#222222",
    lineColor: "#222222",
    secondaryColor: "#ffffff",
    tertiaryColor: "#ffffff",
    nodeBorder: "#222222",
    mainBkg: "#ffffff",
    clusterBkg: "#f8f8f8",
    clusterBorder: "#222222",
    edgeLabelBackground: "#ffffff",
    nodeTextColor: "#222222",
  },
};

/**
 * Renders Mermaid diagrams from campaign days to PNG images using @mermaid-js/mermaid-cli.
 * Adds a title from the day's angle and uses hand-drawn styling.
 * Returns a Map of dayNumber → PNG file path.
 */
export async function renderCampaignDiagrams(
  days: LinkedInDay[],
  outputDir = "./output/diagrams"
): Promise<Map<number, string>> {
  await mkdir(outputDir, { recursive: true });

  // Use existing config if present, otherwise write default
  const configPath = join(outputDir, "mermaid-config.json");
  try {
    await access(configPath);
    logger.debug("Using existing mermaid-config.json");
  } catch {
    await writeFile(configPath, JSON.stringify(DEFAULT_MERMAID_CONFIG), "utf-8");
    logger.debug("Wrote default mermaid-config.json");
  }

  const results = new Map<number, string>();

  for (const day of days) {
    const mermaidCode = day.linkedin.mermaidDiagram;
    if (!mermaidCode || mermaidCode.trim().length === 0) {
      logger.warn("No mermaid diagram for day", { day: day.dayNumber });
      continue;
    }

    // Strip markdown fences if present
    let cleanCode = mermaidCode.trim();
    if (cleanCode.startsWith("```")) {
      cleanCode = cleanCode.replace(/^```(?:mermaid)?\n?/, "").replace(/\n?```$/, "");
    }

    // Add Mermaid frontmatter title from the day's teaching point (content-driven, not generic)
    // Use the hook if available (it's written as a LinkedIn-style headline), otherwise fall back to teaching point
    const rawTitle = day.linkedin.hook || day.teachingPoint;
    const title = rawTitle.length > 70 ? rawTitle.slice(0, 67) + "..." : rawTitle;
    cleanCode = `---\ntitle: "${title.replace(/"/g, '\\"')}"\n---\n${cleanCode}`;

    const inputPath = join(outputDir, `day-${day.dayNumber}.mmd`);
    const outputPath = join(outputDir, `day-${day.dayNumber}.png`);

    await writeFile(inputPath, cleanCode, "utf-8");

    try {
      const { stderr } = await execFileAsync("npx", [
        "-y",
        "@mermaid-js/mermaid-cli",
        "-i", inputPath,
        "-o", outputPath,
        "-c", configPath,
        "-b", "white",
        "--scale", "3",
      ], { timeout: 60_000 });

      if (stderr) {
        logger.debug("Mermaid CLI stderr (non-fatal)", { day: day.dayNumber, stderr: stderr.slice(0, 300) });
      }

      logger.info("Rendered diagram", {
        day: day.dayNumber,
        style: day.linkedin.diagramStyle,
        output: outputPath,
      });
      results.set(day.dayNumber, outputPath);
    } catch (err: unknown) {
      const execErr = err as { stderr?: string; code?: number };
      try {
        await access(outputPath);
        logger.warn("Mermaid CLI exited with error but output file exists — using it", {
          day: day.dayNumber,
          stderr: execErr.stderr?.slice(0, 300),
        });
        results.set(day.dayNumber, outputPath);
      } catch {
        logger.error("Failed to render diagram", {
          day: day.dayNumber,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  return results;
}
