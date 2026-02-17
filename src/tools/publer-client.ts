import { readFile } from "node:fs/promises";
import { z } from "zod";
import { env } from "../config/env.js";
import { defaultConfig, type AppConfig } from "../config/settings.js";
import type { LinkedInDay } from "../pipelines/content-pipeline.types.js";
import { logger } from "../utils/logger.js";

const MediaUploadResponseSchema = z.object({
  id: z.string(),
});

/**
 * Publer API response from /posts/schedule is a job ID for async processing.
 * We poll for completion.
 */
const ScheduleResponseSchema = z.object({
  job_id: z.string(),
});

const JobStatusSchema = z.object({
  status: z.string(),
  payload: z.array(z.object({
    id: z.string().optional(),
    state: z.string().optional(),
  })).optional(),
});

export class PublerClient {
  private apiKey: string;
  private workspaceId: string;
  private linkedinAccountId: string;
  private baseUrl: string;
  private rateLimitMs: number;

  constructor(config: AppConfig = defaultConfig) {
    this.apiKey = env.PUBLER_API_KEY;
    this.workspaceId = env.PUBLER_WORKSPACE_ID;
    this.linkedinAccountId = env.PUBLER_LINKEDIN_ACCOUNT_ID;
    this.baseUrl = config.publer.baseUrl;
    this.rateLimitMs = config.publer.rateLimitMs;

    if (!this.apiKey || !this.workspaceId || !this.linkedinAccountId) {
      throw new Error(
        "Publer credentials missing. Set PUBLER_API_KEY, PUBLER_WORKSPACE_ID, and PUBLER_LINKEDIN_ACCOUNT_ID in .env"
      );
    }
  }

  private headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer-API ${this.apiKey}`,
      "Publer-Workspace-Id": this.workspaceId,
    };
  }

  /**
   * Strip markdown bold (**text**) since LinkedIn doesn't render markdown.
   */
  private stripMarkdown(text: string): string {
    return text.replace(/\*\*(.*?)\*\*/g, "$1");
  }

  private formatPost(day: LinkedInDay): string {
    const li = day.linkedin;
    const assembled = [
      li.hook,
      "",
      li.body,
      "",
      li.engagementQuestion,
      "",
      li.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" "),
    ].join("\n");
    return this.stripMarkdown(assembled);
  }

  async uploadMedia(filePath: string): Promise<string> {
    logger.info("Uploading media to Publer", { filePath });

    const fileBuffer = await readFile(filePath);
    const blob = new Blob([fileBuffer], { type: "image/png" });
    const formData = new FormData();
    formData.append("file", blob, filePath.split("/").pop() ?? "diagram.png");

    const res = await fetch(`${this.baseUrl}/media`, {
      method: "POST",
      headers: {
        Authorization: `Bearer-API ${this.apiKey}`,
        "Publer-Workspace-Id": this.workspaceId,
      },
      body: formData,
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Publer media upload error ${res.status}: ${body}`);
    }

    const data = await res.json();
    const validated = MediaUploadResponseSchema.safeParse(data);
    if (!validated.success) {
      logger.warn("Media upload response didn't match expected schema", { data });
      return String(data.id ?? "unknown");
    }
    return validated.data.id;
  }

  /**
   * Poll a Publer job until it completes or times out.
   */
  private async pollJob(jobId: string, maxAttempts = 15, intervalMs = 2000): Promise<z.infer<typeof JobStatusSchema>> {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise((r) => setTimeout(r, intervalMs));

      const res = await fetch(`${this.baseUrl}/job_status/${jobId}`, {
        headers: this.headers(),
      });

      if (!res.ok) {
        logger.warn("Job poll returned non-200", { jobId, status: res.status });
        continue;
      }

      const data = await res.json();
      logger.info("Job poll response", { jobId, attempt: i + 1, data: JSON.stringify(data).slice(0, 500) });

      // Publer returns status as a string. "complete" means done.
      const status = typeof data === "object" && data !== null ? (data as Record<string, unknown>).status : undefined;
      if (status === "complete") {
        return data as z.infer<typeof JobStatusSchema>;
      }
    }

    throw new Error(`Job ${jobId} did not complete within ${maxAttempts * intervalMs / 1000}s`);
  }

  async createDraft(
    content: string,
    scheduledAt: string,
    mediaIds?: string[]
  ): Promise<{ postId: string; state: string }> {
    logger.info("Creating Publer draft", { scheduledAt, contentLength: content.length, mediaCount: mediaIds?.length ?? 0 });

    // Build the network-specific post content
    const networkContent: Record<string, unknown> = {
      type: mediaIds && mediaIds.length > 0 ? "photo" : "status",
      text: content,
    };

    if (mediaIds && mediaIds.length > 0) {
      networkContent.media = mediaIds.map((id) => ({
        id,
        type: "image",
        alt_text: "Campaign diagram",
      }));
    }

    const payload = {
      bulk: {
        state: "draft",
        posts: [
          {
            networks: {
              linkedin: networkContent,
            },
            accounts: [
              {
                id: this.linkedinAccountId,
                scheduled_at: scheduledAt,
              },
            ],
          },
        ],
      },
    };

    const res = await fetch(`${this.baseUrl}/posts/schedule`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Publer API error ${res.status}: ${body}`);
    }

    const data = await res.json();
    const scheduleResult = ScheduleResponseSchema.safeParse(data);

    if (scheduleResult.success) {
      // Async job — poll for completion
      logger.info("Draft job submitted, polling...", { jobId: scheduleResult.data.job_id });
      const jobResult = await this.pollJob(scheduleResult.data.job_id);

      const postId = jobResult.payload?.[0]?.id ?? "unknown";
      const state = jobResult.payload?.[0]?.state ?? "draft";
      return { postId, state };
    }

    // Fallback: maybe it returned the post directly
    logger.warn("Schedule response didn't return job_id, treating as direct response", { data });
    return { postId: String(data.id ?? "unknown"), state: String(data.state ?? "draft") };
  }

  async createCampaignDrafts(
    days: LinkedInDay[],
    startDate: string,
    diagramPaths?: Map<number, string>
  ): Promise<Array<{ day: number; postId: string; scheduledAt: string; state: string }>> {
    const results: Array<{ day: number; postId: string; scheduledAt: string; state: string }> = [];

    const scheduleDates = getWeekdayDates(startDate, days.length);

    for (const day of days) {
      const dateStr = scheduleDates[day.dayNumber - 1]!;
      // Schedule at 9:00 AM ET (14:00 UTC)
      const scheduledAt = `${dateStr}T14:00:00Z`;

      // Upload diagram image if available
      let mediaIds: string[] | undefined;
      const diagramPath = diagramPaths?.get(day.dayNumber);
      if (diagramPath) {
        const mediaId = await this.uploadMedia(diagramPath);
        mediaIds = [mediaId];
        logger.info("Attached diagram to draft", { day: day.dayNumber, mediaId });
      }

      const content = this.formatPost(day);
      const response = await this.createDraft(content, scheduledAt, mediaIds);
      results.push({ day: day.dayNumber, postId: response.postId, scheduledAt, state: response.state });

      logger.info("Created draft", { day: day.dayNumber, postId: response.postId, scheduledAt, state: response.state });

      // Rate limiting
      if (day.dayNumber < days.length) {
        await new Promise((r) => setTimeout(r, this.rateLimitMs));
      }
    }

    return results;
  }
}

/**
 * Returns `count` weekday dates (Mon-Fri) starting from `startDate`.
 * Skips Saturday and Sunday.
 */
function getWeekdayDates(startDate: string, count: number): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);

  while (dates.length < count) {
    const dayOfWeek = current.getDay(); // 0=Sun, 6=Sat
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      dates.push(current.toISOString().split("T")[0]!);
    }
    current.setDate(current.getDate() + 1);
  }

  return dates;
}
