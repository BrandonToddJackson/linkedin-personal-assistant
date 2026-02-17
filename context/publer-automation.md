LinkedIn Campaign Automation Blueprint

  A replicable design pattern for scheduled social media campaigns with AI content generation, multi-provider
   publishing, and idempotent delivery.

  ---
  First Principles

  Every decision in this system traces back to five axioms:

  #: 1
  Principle: Content is data, not code
  Implication: Posts live in a JSON file, not hardcoded. Any content change is a data edit, not a deploy.
  ────────────────────────────────────────
  #: 2
  Principle: Publish once, never twice
  Implication: KV-backed idempotency ensures a post is never double-sent, even if cron fires multiple times.
  ────────────────────────────────────────
  #: 3
  Principle: Primary + fallback, always
  Implication: Publer is primary; Unipile is fallback. If both fail, the system halts gracefully.
  ────────────────────────────────────────
  #: 4
  Principle: Generate offline, publish online
  Implication: AI generation is a dev-time script (human reviews output). The cron only reads finalized JSON.
  ────────────────────────────────────────
  #: 5
  Principle: Weekday-only calendar math
  Implication: One function (getDayIndex) maps calendar dates to campaign days, skipping weekends
    deterministically.

  ---
  System Architecture

  graph TB
      subgraph "DESIGN TIME (manual, dev machine)"
          A[linkedin-bodies-v2.ts<br/>45 outline drafts] -->
  B[generate-linkedin-post-with-anthropic.ts<br/>Claude Sonnet refines each post]
          C[linkedin-story-format.md<br/>+ formatting-rules.md<br/>+ post-outline.md] --> B
          D[industry-events-by-arc.json<br/>Industry context per arc] --> B
          B --> E[linkedin-build-in-public.json<br/>45 finalized posts + metadata]
      end

      subgraph "BULK LOAD (one-time, dev machine)"
          E --> F[publer-load-45-days.ts<br/>Push all posts to Publer calendar]
          F --> G[Publer API<br/>POST /posts/schedule]
      end

      subgraph "DAILY PUBLISH (automated, Vercel)"
          H[Vercel Cron<br/>12:00 UTC daily] --> I[/api/cron/post-linkedin<br/>route.ts]
          I -->|1. Auth| J{CRON_SECRET<br/>timing-safe compare}
          J -->|2. Day calc| K[getDayIndex<br/>weekday math]
          K -->|3. Idempotency| L{Vercel KV<br/>linkedin_last_published}
          L -->|4. Lookup| E
          E -->|5. Publish| M[tryPubler]
          M -->|fail| N[tryUnipile]
          M -->|success| O[Update KV]
          N -->|success| O
          N -->|fail| P[500 error]
          O --> Q[200 success<br/>dayIndex + theme]
      end

      subgraph "VERIFICATION (manual)"
          R[publer-list-posts.ts] --> G
          S[publer-list-workspaces.ts] --> G
          T[publer-delete-scheduled-posts.ts] --> G
          U[publer-scan-workspaces-for-posts.ts] --> G
      end

      G --> V[LinkedIn Company Page]

  ---
  Data Flow (Sequential)

  sequenceDiagram
      participant Dev as Developer
      participant Claude as Anthropic Claude
      participant JSON as linkedin-build-in-public.json
      participant Cron as Vercel Cron
      participant Route as /api/cron/post-linkedin
      participant KV as Vercel KV
      participant Publer as Publer API
      participant Unipile as Unipile API
      participant LI as LinkedIn

      Note over Dev,Claude: PHASE 1: Content Generation (dev-time)
      Dev->>Claude: generate-linkedin-post-with-anthropic.ts --day=N
      Claude-->>Dev: Refined post body (1200-1800 chars)
      Dev->>JSON: updatePostInJson(day, body)

      Note over Dev,Publer: PHASE 2: Bulk Load (one-time)
      Dev->>JSON: Read all 45 posts
      Dev->>Publer: POST /posts/schedule (bulk, weekday dates)
      Publer-->>Dev: job_id (async)

      Note over Cron,LI: PHASE 3: Daily Publish (automated)
      Cron->>Route: GET /api/cron/post-linkedin
      Route->>Route: Auth check (timing-safe)
      Route->>Route: getDayIndex(campaignStartDate)
      Route->>KV: GET linkedin_last_published
      KV-->>Route: lastPublished (number)
      alt dayIndex <= lastPublished
          Route-->>Cron: "Already published (idempotent)"
      else new day
          Route->>JSON: Read post[dayIndex]
          Route->>Publer: POST /posts/schedule
          alt Publer succeeds
              Publer-->>LI: Publish to Company Page
          else Publer fails
              Route->>Unipile: POST (fallback)
              Unipile-->>LI: Publish to Company Page
          end
          Route->>KV: SET linkedin_last_published = dayIndex
          Route-->>Cron: {success, dayIndex, theme}
      end

  ---
  Component Breakdown

  1. Content Layer (the "what")

  docs/content/
  ├── linkedin-build-in-public.json   # SOURCE OF TRUTH: 45 posts, dates, themes
  ├── linkedin-bodies-v2.ts           # Outline drafts (input to AI generator)
  ├── industry-events-by-arc.json     # Industry context per narrative arc
  └── templates/
      ├── linkedin-story-format.md    # Post structure (hook→pain→insight→CTA)
      ├── linkedin-post-outline.md    # Sequential log checklist
      └── linkedin-formatting-rules.md # Character limits, no-markdown, hashtags


  JSON schema (the contract everything reads):
  interface ContentPayload {
    campaignStartDate: string;          // "2026-02-16"
    posts: {
      day: number;                       // 1-45
      publish_date: string;              // ISO 8601
      theme: string;                     // Narrative arc label
      body: string;                      // Final post text (Unicode bold/italic, no markdown)
      cta: string;                       // Call to action
      media_url?: string | null;         // Optional image/video
    }[];
  }

  2. AI Generation Layer (the "how it's written")

  graph LR
      A[Outline from bodies-v2.ts] --> D[buildPrompts]
      B[Format rules from templates/] --> D
      C[Industry events by arc] --> D
      D --> E[System prompt<br/>Author positioning + voice + format]
      D --> F[User prompt<br/>Day-specific lesson + outline + rules]
      E --> G[Anthropic API<br/>claude-sonnet-4]
      F --> G
      G --> H[Post body]
      H --> I[updatePostInJson<br/>Write to JSON]

  Key design decisions:
  - Generation is offline (dev runs it manually, reviews output)
  - Each day has a DAY_INDEX entry with: arc, lesson, industry_shift, theme
  - System prompt encodes: author positioning, undertone (AI+Bible guardrails), voice variety rules
  - Output is raw post text, no labels, ending with exact hashtag line
  - 1,500ms delay between posts when generating all 45 (rate limit courtesy)

  3. Publishing Layer (the "when and where")

  Publer API integration:
  // POST /posts/schedule
  {
    bulk: {
      state: "scheduled" | "draft",   // PUBLER_POST_AS_DRAFT=1 for review
      posts: [{
        networks: {
          linkedin: { type: "status", text: body, media?: [url] }
        },
        accounts: [{
          id: PUBLER_LINKEDIN_ACCOUNT_ID,
          scheduled_at: ISO_8601_timestamp
        }]
      }]
    }
  }
  // Headers: Authorization: Bearer-API <key>, Publer-Workspace-Id: <id>

  Two publishing modes:

  ┌──────────────┬────────────────────────┬───────────────────────────────────────────────┐
  │     Mode     │          Env           │                   Behavior                    │
  ├──────────────┼────────────────────────┼───────────────────────────────────────────────┤
  │ Auto-publish │ (default)              │ state: "scheduled", goes live ~1 min later    │
  ├──────────────┼────────────────────────┼───────────────────────────────────────────────┤
  │ Draft/review │ PUBLER_POST_AS_DRAFT=1 │ state: "draft", you edit/approve in Publer UI │
  └──────────────┴────────────────────────┴───────────────────────────────────────────────┘

  4. Idempotency Layer (the "never twice")

  graph TD
      A[Cron fires] --> B{KV available?}
      B -->|yes| C[GET linkedin_last_published]
      B -->|no| D[Proceed without guard]
      C --> E{dayIndex <= lastPublished?}
      E -->|yes| F[Return: Already published]
      E -->|no| G[Publish post]
      D --> G
      G --> H{KV available?}
      H -->|yes| I[SET linkedin_last_published = dayIndex]
      H -->|no| J[Log warning, proceed]

  KV is optional but recommended. Without it the system still works but can't prevent double-posts if cron
  fires twice in a day.

  5. Calendar Math (the "which day")

  // getDayIndex: maps a real date to campaign day number (weekdays only)
  // Campaign start = Sunday 2026-02-16 → Day 1 = Monday 2026-02-17
  // Skips Saturday (6) and Sunday (0)
  // Returns 0 if: before start date, or today is weekend

  function getDayIndex(startDateStr: string): number {
    // Walk from start date to today, counting only weekdays
    // Returns 1-based day number
  }

  // getNthWeekdayDate: inverse — given day N, return the calendar date
  function getNthWeekdayDate(campaignStartDate: string, dayIndex: number): Date {
    // Skip to first weekday, then advance N-1 weekdays
  }

  ---
  Operational Scripts

  ┌──────────────────────────────────────────┬──────────────────────────────────────┬─────────────────┐
  │                  Script                  │               Purpose                │      When       │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ generate-linkedin-post-with-anthropic.ts │ AI-generate/refine posts             │ Before campaign │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ publer-load-45-days.ts [from] [to]       │ Bulk-load posts to Publer            │ One-time setup  │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ publer-list-workspaces.ts                │ Find workspace + account IDs         │ Setup           │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ publer-list-posts.ts [state]             │ Verify scheduled/draft/pending posts │ Verification    │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ publer-delete-scheduled-posts.ts         │ Clean up before re-loading           │ Migration       │
  ├──────────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤
  │ publer-scan-workspaces-for-posts.ts      │ Find posts across workspaces         │ Debugging       │
  └──────────────────────────────────────────┴──────────────────────────────────────┴─────────────────┘

  ---
  Environment Variables (standalone project)

  # Required
  LINKEDIN_CAMPAIGN_ENABLED=1
  CRON_SECRET=<random-token>
  PUBLER_API_KEY=<from-publer-settings>
  PUBLER_WORKSPACE_ID=<workspace-id>
  PUBLER_LINKEDIN_ACCOUNT_ID=<linkedin-company-page-account-id>

  # Optional
  PUBLER_API_URL=https://app.publer.com/api/v1  # default
  PUBLER_POST_AS_DRAFT=1                         # draft mode
  KV_REST_API_URL=<vercel-kv>                    # idempotency
  KV_REST_API_TOKEN=<vercel-kv>
  UNIPILE_API_URL=<fallback-publisher>            # fallback
  UNIPILE_API_KEY=<fallback-key>
  ANTHROPIC_API_KEY=<for-generation>              # dev-time only


  ---
  Optimizations for Standalone Extraction

  1. Decouple from Next.js -- The cron route is a standard HTTP handler. Extract to Express/Hono/Cloudflare
  Worker. The core logic is ~100 lines with zero framework dependency.
  2. Replace Vercel KV -- Any key-value store works (Redis, Upstash, DynamoDB, even a JSON file for
  single-instance). The contract is get(key) → number | null and set(key, number).
  3. Generic platform support -- The Publer API payload uses networks.linkedin. Swap to networks.twitter,
  networks.facebook, etc. for multi-platform. The tryPubler function is already isolated.
  4. Content schema validation -- Add Zod validation on the JSON payload at startup. Current system trusts
  the file; a standalone version should validate.
  5. Observability -- The createLogger import is GodlyDeeds-specific. Replace with console or pino. Add
  structured logging for: day published, provider used, latency, failures.
  6. Retry with backoff -- Current system tries Publer once, then Unipile once. Add exponential backoff (1s,
  2s, 4s) before falling through to the next provider.
  7. Webhook verification -- Publer returns job_id for async jobs. Add a verification step (poll GET
  /posts/{id} or use Publer webhooks) to confirm the post actually went live.
  8. Multi-campaign support -- Current system reads one JSON file. Generalize to:
  campaigns/{campaign-id}/content.json with a campaign registry. The KV key becomes
  {campaign-id}_last_published.
  9. Preview/approval workflow -- The PUBLER_POST_AS_DRAFT mode is good. Add a Slack/email notification when
  a draft is created so you don't forget to approve.
  10. Content versioning -- The JSON file is git-tracked but has no explicit version. Add a schemaVersion
  field and migration logic for when the format changes.

  ---
  Standalone Project Structure

  linkedin-campaign-automation/
  ├── content/
  │   ├── campaign.json              # Posts + metadata (source of truth)
  │   ├── outlines.ts                # Draft outlines for AI generation
  │   ├── industry-context.json      # Industry events by arc
  │   └── templates/
  │       ├── story-format.md
  │       ├── post-outline.md
  │       └── formatting-rules.md
  ├── src/
  │   ├── cron.ts                    # Daily publish handler (HTTP)
  │   ├── calendar.ts                # getDayIndex, getNthWeekdayDate
  │   ├── publishers/
  │   │   ├── publer.ts              # Primary publisher
  │   │   └── unipile.ts             # Fallback publisher
  │   ├── idempotency.ts             # KV-backed dedup
  │   └── generate.ts                # AI content generation script
  ├── scripts/
  │   ├── load-campaign.ts           # Bulk-load to Publer
  │   ├── list-posts.ts              # Verify scheduled posts
  │   ├── list-workspaces.ts         # Discover IDs
  │   └── delete-posts.ts            # Cleanup
  ├── .env.example
  └── README.md


  This gives you a clean, framework-agnostic system you can deploy on any platform with a cron scheduler and
  an HTTP endpoint.