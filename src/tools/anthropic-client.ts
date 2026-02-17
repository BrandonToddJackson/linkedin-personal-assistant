import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env.js";
import { defaultConfig } from "../config/settings.js";
import {
  LinkedInCampaignSchema,
  type LinkedInCampaign,
} from "../pipelines/content-pipeline.types.js";
import type { ContextDocs } from "../utils/file-loader.js";
import { logger } from "../utils/logger.js";

const client = new Anthropic({
  apiKey: env.ANTHROPIC_API_KEY,
  timeout: 10 * 60 * 1000,
});

const PROMPTS_DIR = resolve("./prompts");

async function loadPromptTemplate(filename: string): Promise<string> {
  return readFile(resolve(PROMPTS_DIR, filename), "utf-8");
}

async function buildUserMessage(context: ContextDocs, date: string): Promise<string> {
  const [template, schemaHint] = await Promise.all([
    loadPromptTemplate("linkedin-campaign-user.md"),
    loadPromptTemplate("linkedin-campaign-schema.json"),
  ]);

  return template
    .replace(/\{\{PORTFOLIO\}\}/g, context.portfolio)
    .replace(/\{\{SWOT\}\}/g, context.swot)
    .replace(/\{\{DATE\}\}/g, date)
    .replace(/\{\{SCHEMA_HINT\}\}/g, schemaHint);
}

/**
 * Extracts the outermost JSON object from a string by matching braces.
 * Handles cases where the model appends commentary after the JSON.
 */
function extractJsonObject(text: string): string {
  const start = text.indexOf("{");
  if (start === -1) return text;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (escape) { escape = false; continue; }
    if (ch === "\\") { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{") depth++;
    if (ch === "}") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return text;
}

export async function generateCampaign(
  context: ContextDocs,
  config = defaultConfig
): Promise<LinkedInCampaign> {
  const today = new Date().toISOString().split("T")[0];
  logger.info("Generating LinkedIn campaign", { model: config.anthropic.model, date: today });

  const userMessage = await buildUserMessage(context, today!);

  // Use streaming to prevent connection timeouts on long generations.
  // Web search tool enables real-time news discovery instead of hallucinated findings.
  const stream = client.messages.stream({
    model: config.anthropic.model,
    max_tokens: config.anthropic.maxTokens,
    system: context.contentInstructions,
    tools: [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 10,
      },
    ],
    messages: [
      { role: "user", content: userMessage },
    ],
  });

  let tokenCount = 0;
  stream.on("text", () => {
    tokenCount++;
    if (tokenCount % 500 === 0) {
      logger.debug("Streaming progress", { tokensReceived: tokenCount });
    }
  });

  const response = await stream.finalMessage();

  // With tool use, the response may contain multiple content blocks (tool_use, tool_result, text).
  // Collect all text blocks and extract JSON from the final one.
  const textBlocks = response.content.filter((b) => b.type === "text");
  if (textBlocks.length === 0) {
    throw new Error("No text content in Anthropic response");
  }

  const lastTextBlock = textBlocks[textBlocks.length - 1]!;
  if (lastTextBlock.type !== "text") {
    throw new Error("No text content in Anthropic response");
  }

  const raw = extractJsonObject(lastTextBlock.text);

  logger.info("API response received", {
    stopReason: response.stop_reason,
    outputTokens: response.usage.output_tokens,
    inputTokens: response.usage.input_tokens,
    responseLength: raw.length,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // LLMs sometimes emit unescaped control characters inside JSON string values.
    // Sanitize by replacing literal control chars (except \n \r \t) inside strings.
    const sanitized = raw.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");
    try {
      parsed = JSON.parse(sanitized);
      logger.warn("JSON required sanitization of control characters");
    } catch (e2) {
      logger.error("Failed to parse JSON from Anthropic response", {
        first500: raw.slice(0, 500),
        last200: raw.slice(-200),
      });
      throw new Error(`JSON parse failed: ${e2 instanceof Error ? e2.message : String(e2)}`);
    }
  }

  const validated = LinkedInCampaignSchema.safeParse(parsed);
  if (!validated.success) {
    logger.error("Zod validation failed", {
      issues: validated.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    });
    throw new Error(`Campaign output validation failed: ${validated.error.issues.length} issues`);
  }

  logger.info("Campaign generated successfully", { anchor: validated.data.anchor });
  return validated.data;
}
