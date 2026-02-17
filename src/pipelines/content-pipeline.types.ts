import { z } from "zod";

// --- Signal Scorecard ---

export const SignalScoreSchema = z.object({
  architecturalNovelty: z.number().min(0).max(5),
  operationalLeverage: z.number().min(0).max(5),
  securityRelevance: z.number().min(0).max(5),
  buildabilityForSmallTeams: z.number().min(0).max(5),
  sourceQuality: z.number().min(0).max(5),
  total: z.number().min(0).max(25),
  justifications: z.object({
    architecturalNovelty: z.string(),
    operationalLeverage: z.string(),
    securityRelevance: z.string(),
    buildabilityForSmallTeams: z.string(),
    sourceQuality: z.string(),
  }),
});

// --- Source ---

export const SourceSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  publishDate: z.string(),
  isPrimary: z.boolean(),
});

// --- Anchor Thesis ---

export const AnchorThesisSchema = z.object({
  realChange: z.string(),
  misunderstanding: z.string(),
  correctArchitecturalResponse: z.string(),
});

// --- What It Means For Me ---

export const WhatItMeansSchema = z.object({
  oneLineSummary: z.string(),
  whyItMatters: z.array(z.string()).min(3).max(3),
  whatYouShouldDo: z.array(z.string()).min(3).max(3),
  watchOuts: z.array(z.string()).min(2).max(2),
  whoThisIsFor: z.string(),
  whoThisIsNotFor: z.string(),
  thirtySecondExplanation: z.string(),
});

// --- Channel Content Schemas ---

export const LinkedInPostSchema = z.object({
  hook: z.string(),
  body: z.string(),
  mermaidDiagram: z.string(),
  diagramStyle: z.string(),
  hashtags: z.array(z.string()).min(8).max(12),
  engagementQuestion: z.string(),
});

export const EmailContentSchema = z.object({
  subject: z.string(),
  body: z.string(),
  replyCta: z.string(),
});

export const NewsletterSchema = z.object({
  section: z.string(),
});

export const XContentSchema = z.object({
  singleTweet: z.string(),
  thread: z.array(z.string()).min(5).max(7),
});

export const InstagramSchema = z.object({
  slides: z.array(
    z.object({
      title: z.string(),
      speakerNotes: z.string(),
    })
  ).min(8).max(8),
});

export const RedditSchema = z.object({
  title: z.string(),
  body: z.string(),
  discussionQuestions: z.array(z.string()).min(2).max(2),
});

export const SoundbiteBankSchema = z.array(z.string()).min(3).max(3);

// --- Technical Teardown ---

export const TechnicalTeardownSchema = z.object({
  whatChanged: z.string(),
  referenceArchitecture: z.string(),
  keyDesignDecisions: z.string(),
  tradeoffs: z.string(),
  failureModes: z.string(),
  securityAndSafety: z.string(),
  buildBuyGuidance: z.string(),
  smallTeamImplications: z.string(),
  measurableOutcomes: z.string(),
});

// --- Weekend Build SOP ---

export const WeekendBuildSOPSchema = z
  .record(z.string(), z.unknown())
  .nullable()
  .optional();

// ============================================================
// Phase 1: LinkedIn-only campaign (used by default)
// ============================================================

export const LinkedInDaySchema = z.object({
  dayNumber: z.number().min(1).max(5),
  angle: z.string(),
  teachingPoint: z.string(),
  proofPoint: z.string(),
  action: z.string(),
  cta: z.string(),
  whatItMeansForYou: z.string(),
  linkedin: LinkedInPostSchema,
});

export const LinkedInCampaignSchema = z.object({
  date: z.string(),
  anchor: z.string(),
  anchorReason: z.string(),
  sources: z.array(SourceSchema).min(2).max(7),
  signalScore: SignalScoreSchema,
  thesis: AnchorThesisSchema,
  teardown: TechnicalTeardownSchema,
  whatItMeansForMe: WhatItMeansSchema,
  days: z.array(LinkedInDaySchema).length(5),
  weekendBuildSOP: WeekendBuildSOPSchema,
});

export type LinkedInCampaign = z.infer<typeof LinkedInCampaignSchema>;
export type LinkedInDay = z.infer<typeof LinkedInDaySchema>;
export type LinkedInPost = z.infer<typeof LinkedInPostSchema>;

// ============================================================
// Phase 2: Full cross-channel day (future — generated per-day
// using the anchor brief + LinkedIn post as context)
// ============================================================

export const FullDayCampaignSchema = LinkedInDaySchema.extend({
  email: EmailContentSchema,
  newsletter: NewsletterSchema,
  x: XContentSchema,
  instagram: InstagramSchema,
  reddit: RedditSchema,
  soundbites: SoundbiteBankSchema,
});

export const FullCampaignSchema = LinkedInCampaignSchema.extend({
  days: z.array(FullDayCampaignSchema).length(5),
});

export type FullDayCampaign = z.infer<typeof FullDayCampaignSchema>;
export type FullCampaign = z.infer<typeof FullCampaignSchema>;
