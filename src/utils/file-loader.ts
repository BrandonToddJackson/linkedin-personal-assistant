import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { defaultConfig } from "../config/settings.js";
import { logger } from "./logger.js";

export async function loadContextFile(
  filename: string,
  contextDir = defaultConfig.content.contextDir
): Promise<string> {
  const filePath = resolve(join(contextDir, filename));
  logger.debug("Loading context file", { filePath });
  return readFile(filePath, "utf-8");
}

export interface ContextDocs {
  contentInstructions: string;
  portfolio: string;
  swot: string;
}

export async function loadAllContext(
  contextDir = defaultConfig.content.contextDir
): Promise<ContextDocs> {
  const [contentInstructions, portfolio, swot] = await Promise.all([
    loadContextFile("content-instructions.md", contextDir),
    loadContextFile("brandon-portfolio.md", contextDir),
    loadContextFile("openclaw-swot.md", contextDir),
  ]);

  logger.info("Loaded all context files", {
    contentInstructions: contentInstructions.length,
    portfolio: portfolio.length,
    swot: swot.length,
  });

  return { contentInstructions, portfolio, swot };
}
