import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  ANTHROPIC_API_KEY: z.string().min(1, "ANTHROPIC_API_KEY is required"),
  PUBLER_API_KEY: z.string().optional().default(""),
  PUBLER_WORKSPACE_ID: z.string().optional().default(""),
  PUBLER_LINKEDIN_ACCOUNT_ID: z.string().optional().default(""),
});

function loadEnv() {
  const result = EnvSchema.safeParse(process.env);
  if (!result.success) {
    const missing = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    console.error(`Missing or invalid environment variables:\n${missing}`);
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
export type Env = z.infer<typeof EnvSchema>;
