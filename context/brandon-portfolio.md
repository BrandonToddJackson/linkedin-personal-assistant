# Brandon Jackson — Technical Portfolio

> **AI Product Builder | Full-Stack Engineer | Systems Architect**
>
> I build production-grade AI systems that solve real business problems — from multi-agent orchestration to real-time ML pipelines. This portfolio showcases 8 projects spanning AI/ML, full-stack development, browser automation, and business intelligence.

---

## At a Glance

| Project | Domain | AI/ML Stack | Architecture |
|---------|--------|-------------|--------------|
| [GrowthOS (FD Automation)](#1-growthosfd-automation) | Multi-Agent AI | LangGraph, Groq, DeepSeek, mem0 | 13 Microservices (Railway) |
| [Hint AI](#2-hint-ai) | AI Trading Signals | TA-Lib, Groq, Multi-LLM Enrichment | Microservices + Real-Time Streaming |
| [Jearny AI](#3-jearny-ai) | AI Job Automation | Claude, Playwright MCP, Vision AI | Pipeline + Agent (MCP) |
| [Business Intelligence](#4-business-intelligence-platform) | Analytics & BI | DeepSeek Chat, Query Classification | Serverless + ETL Orchestration |
| [GodlyDeeds](#5-godlydeeds) | AI Bible Study Platform | Groq, Gemini 2.0, ElevenLabs, Hume | Hybrid Full-Stack + Mobile |
| [VibeCode Audit](#6-vibecode-audit) | AI Security Scanner | Groq LLM Analysis Agent | Monorepo + Agent Pipeline |
| [AI Academy Landing](#7-ai-systems-academy) | SaaS Landing + AI Forms | Groq (Llama 3.3-70B) | Hybrid Monolith + Serverless |
| [AI Workbooks](#8-ai-workbooks) | EdTech + AI | OpenAI TTS, DeepSeek Chat | Serverless + Static |

---

## 1. GrowthOS — FD Automation

**A 13-agent AI automation system powering business growth with Notion hub-and-spoke coordination, autonomous worker polling, and Railway-deployed specialized agents.**

### The Problem
Manual business operations (research, content, sales, support, analytics) don't scale. Human bottlenecks slow growth.

### The Solution
A fully autonomous multi-agent system where a Supervisor CEO decomposes tasks, routes them through Notion, and 13 specialized agents execute independently — polling every 5 minutes with human-in-the-loop steering.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| LLM Routing | Groq (Llama 3.3-70B), Cerebras, SambaNova, DeepSeek | Cost-based model selection with failover |
| Org Memory | mem0 + Redis + HuggingFace Embeddings | Persistent organizational learning |
| State Machines | LangGraph + LangChain | Agent workflow orchestration |
| Quality Gates | LLM-as-Judge + CEO Exemplar Injection | Output validation before customer-facing channels |
| Cost Control | Budget caps ($0.50/session, $3/day, $10/month) | 90% cost reduction via token optimization |

### Key Dependencies
`fastapi` `langgraph` `langchain` `groq` `mem0ai` `sentence-transformers` `redis` `notion-client` `slack-sdk` `google-api-python-client` `psycopg2-binary` `httpx`

### System Diagram

```mermaid
graph TB
    subgraph Triggers["External Triggers"]
        WH["Webhooks"]
        SL["Slack"]
        MN["Manual"]
    end

    subgraph Orchestration["Orchestration"]
        SUP["Supervisor CEO<br/>Task Decomposer"]
        NOTION[("Notion Task Hub<br/>Central Coordination")]
        WORKER["Worker Service<br/>5-min Polling"]
    end

    subgraph Agents["13 Specialist Agents"]
        A1["Research &<br/>Strategy"]
        A2["Content<br/>Creation"]
        A3["Marketing"]
        A4["Outbound<br/>Sales"]
        A5["Customer<br/>Support"]
        A6["Analytics"]
        A7["Community<br/>Manager"]
        A8["Meeting<br/>Intel"]
    end

    subgraph LLM["Multi-Provider LLM Layer"]
        GR["Groq<br/>Llama 3.3-70B<br/>600 tok/s"]
        CB["Cerebras<br/>Llama 4<br/>2100 tok/s"]
        DS["DeepSeek<br/>Chain-of-Thought"]
    end

    subgraph Memory["Memory & Storage"]
        MEM["mem0<br/>Org Memory"]
        RD[("Redis<br/>Cache")]
        GD["Google Drive<br/>Large Payloads"]
    end

    subgraph APIs["External APIs"]
        KJ["Kajabi"]
        CK["ConvertKit"]
        RDT["Reddit"]
        CRM["Close CRM"]
        FR["Front.app"]
    end

    WH & SL & MN --> SUP
    SUP --> NOTION
    WORKER -->|Polls| NOTION
    NOTION --> A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8
    A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8 --> NOTION
    A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8 --> GR & CB & DS
    A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8 --> MEM
    A1 & A2 & A3 & A4 & A5 & A6 & A7 & A8 --> GD
    A4 & A5 --> CRM & FR
    A3 --> KJ & CK & RDT
    MEM --> RD
```

---

## 2. Hint AI

**Production-ready AI-powered trading signal system with machine learning, real-time market data streaming, multi-timeframe technical analysis, and LLM-enriched signal explanations.**

### The Problem
Retail traders lack institutional-grade signal intelligence. Existing tools are either too complex or too simplistic.

### The Solution
A microservices platform that ingests real-time market data, runs 8-layer confluence analysis across 6 timeframes, enriches signals with LLM explanations, and delivers them via WebSocket to a React Native mobile app.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Signal Engine | NumPy, SciPy, TA-Lib (130+ indicators) | Multi-timeframe technical analysis |
| LLM Enrichment | Groq (primary), OpenAI, Anthropic (fallback) | Educational signal explanations |
| Pattern Detection | Custom algorithms | Head-and-shoulders, triangles, double tops |
| Options Pricing | Black-Scholes, Greeks (Delta/Gamma/Theta/Vega) | Mispricing detection |
| Risk Management | ATR-based stop loss, max drawdown monitoring | Portfolio-level controls |

### Key Dependencies
**Backend:** `fastapi` `numpy` `scipy` `ta-lib` `redis[hiredis]` `alpaca-py` `databento` `groq` `websockets` `prometheus-client` `pybreaker` `tenacity`
**Frontend:** `react-native` `expo` `zustand` `nativewind` `clerk` `react-navigation`

### System Diagram

```mermaid
graph TB
    subgraph Mobile["React Native App (Expo)"]
        UI["Signal Feed<br/>Watchlist<br/>Analytics"]
    end

    subgraph Gateway["FastAPI Gateway :8000"]
        WS["WebSocket<br/>Distributor"]
        PROC["Signal<br/>Processor"]
    end

    subgraph Services["Microservices"]
        ALP["Alpaca Service<br/>:8001<br/>Market Data"]
        LLM["LLM Service<br/>:8002<br/>Enrichment"]
        TRD["Trading Service<br/>:8003<br/>Execution"]
        WL["Watchlist Service<br/>:8004"]
        BF["Backfill Service<br/>Historical Data"]
    end

    subgraph Analysis["Signal Analysis Engine"]
        ADX["ADX Trend"]
        AO["Awesome Oscillator"]
        RSI["RSI + MACD"]
        VOL["Volume Profile"]
        HTF["Heikin-Ashi<br/>Multi-Timeframe"]
        CONF["8-Layer<br/>Confluence Score"]
    end

    subgraph Data["Data & AI"]
        REDIS[("Redis Pub/Sub<br/>+ Sorted Sets")]
        GROQ["Groq API<br/>Llama 3.3-70B"]
        ALPACA["Alpaca Markets<br/>Stocks + Crypto"]
    end

    UI <-->|WebSocket| WS
    WS --> PROC
    ALP -->|market_data| REDIS
    REDIS -->|bars| PROC
    PROC --> ADX & AO & RSI & VOL & HTF
    ADX & AO & RSI & VOL & HTF --> CONF
    CONF -->|signals| REDIS
    REDIS --> LLM
    LLM --> GROQ
    LLM -->|enriched_signals| REDIS
    REDIS --> WS
    REDIS --> TRD
    ALP --> ALPACA
    BF --> ALPACA
    BF --> REDIS
    WL --> REDIS
```

---

## 3. Jearny AI

**An AI agent that fully automates job applications — polling boards, personalizing resumes/cover letters with LLMs, and submitting applications via browser automation with vision-based form filling.**

### The Problem
Applying to 50+ jobs manually is a full-time job. ATS forms vary wildly across platforms.

### The Solution
A pipeline that discovers jobs, scores alignment, generates tailored resumes/cover letters, and auto-fills applications using a triple-layer form discovery engine (CDP + a11y tree + CSS selectors) with LLM verification and retry loops.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| LLM Router | Claude (primary), DeepSeek, Moonshot, NVIDIA | Multi-provider with env-var switching |
| Resume Engine | Claude + RenderCV + FPDF2 | Tailored PDF generation per job |
| Form Intelligence | Playwright MCP + Claude Vision | Triple-source field discovery + verify/retry |
| Job Scoring | Keyword-based alignment (0-100) | Profile-weighted job ranking |
| Chrome Extension | Manifest v3 + Shadow DOM Piercer | Browser-native form filling |

### Key Dependencies
`anthropic` `openai` `playwright` `mcp` `pydantic` `google-api-python-client` `rendercv` `fpdf2` `httpx` `structlog` `opentelemetry-sdk` `prometheus-client`

### System Diagram

```mermaid
graph TB
    subgraph Discovery["Job Discovery"]
        GH["Greenhouse Poller<br/>DuckDuckGo"]
        OR["Oracle HCM<br/>REST API"]
        GM["Gmail Inbox<br/>URL Extraction"]
    end

    subgraph Prep["Job Preparation"]
        EXT["Job Details<br/>Extractor<br/>Claude Haiku"]
        RES["Resume<br/>Personalizer<br/>Claude"]
        CL["Cover Letter<br/>Generator"]
        PDF["PDF Renderer<br/>RenderCV + FPDF2"]
    end

    subgraph State["Orchestration"]
        SHEET["Google Sheets<br/>Pipeline State Machine"]
        DRIVE["Google Drive<br/>Resume/CL Storage"]
    end

    subgraph Apply["Browser Automation"]
        MCP["MCP Browser<br/>Playwright"]
        EXT2["Chrome Extension<br/>v3"]
        V1["v1: A11y Tree<br/>+ LLM Mapping"]
        V2["v2: Triple-Source<br/>+ Verify/Retry"]
    end

    subgraph LLM["LLM Providers"]
        CLAUDE["Anthropic<br/>Claude"]
        DEEP["DeepSeek"]
        MOON["Moonshot/Kimi"]
        NV["NVIDIA NIM"]
    end

    subgraph Observe["Observability"]
        LOG["structlog<br/>JSON"]
        OTEL["OpenTelemetry<br/>Traces"]
        PROM["Prometheus<br/>Metrics"]
    end

    GH & OR & GM --> EXT
    EXT --> RES --> CL --> PDF
    PDF --> DRIVE
    PDF --> SHEET
    SHEET -->|AppType=Auto| MCP
    SHEET -->|AppType=Ext| EXT2
    MCP --> V1 & V2
    EXT2 --> V1 & V2
    V1 & V2 --> CLAUDE & DEEP & MOON & NV
    V1 & V2 --> SHEET
    V1 & V2 --> LOG & OTEL & PROM
```

---

## 4. Business Intelligence Platform

**A full-stack BI platform aggregating data from 8+ sources (Stripe, Kajabi, Facebook Ads, WebinarJam) into unified dashboards with an AI-powered chat assistant for natural language metric queries.**

### The Problem
Business data siloed across 8+ platforms. No single view of revenue, churn, ad performance, and customer health.

### The Solution
Python ETL loaders pull data from every platform into Neon PostgreSQL. A Next.js dashboard with 25+ API endpoints visualizes everything. An AI chat widget lets you ask "What's our ROAS this month?" in plain English.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Chat Assistant | DeepSeek LLM | Natural language metric queries |
| Query Classification | Regex-based (<1ms) | Route questions to correct endpoints |
| ETL Orchestration | n8n + Vercel Cron (dual scheduling) | Daily data loading with redundancy |
| Data Normalization | Pandas + custom schemas | Unified financial/engagement/ops schemas |

### Key Dependencies
**Backend:** `pandas` `stripe` `paypalrestsdk` `httpx` `psycopg2-binary` `notion-client` `groq` `discord.py`
**Frontend:** `next@15` `react@19` `recharts` `d3-hierarchy` `zustand` `jose` `tailwindcss` `pg`

### System Diagram

```mermaid
graph TB
    subgraph Sources["8+ Data Sources"]
        ST["Stripe<br/>3 Accounts"]
        KJ["Kajabi<br/>Courses"]
        FB["Facebook<br/>Ads"]
        WJ["WebinarJam"]
        KT["Kit Email"]
        FR["Front.app<br/>Support"]
    end

    subgraph ETL["ETL Layer (Python)"]
        FL["Financial<br/>Loader"]
        EL["Engagement<br/>Loader"]
        OL["Operations<br/>Loader"]
    end

    subgraph Orch["Orchestration"]
        N8N["n8n Workflows<br/>6 AM EST"]
        CRON["Vercel Cron<br/>2 AM UTC"]
    end

    subgraph DB["Neon PostgreSQL"]
        FT[("financials")]
        ET[("engagement")]
        OT[("operations")]
        CT[("customers")]
    end

    subgraph API["Next.js API Layer (25+ endpoints)"]
        SUM["/data/summary"]
        FIN["/data/financials"]
        ADS["/data/ad-spend"]
        CHR["/data/churn"]
        CHAT["/chat<br/>DeepSeek LLM"]
    end

    subgraph Dash["Dashboard (React + TypeScript)"]
        MC["Metric Cards"]
        RC["Revenue Charts<br/>Recharts"]
        CW["AI Chat Widget"]
        FIL["Time/Source<br/>Filters"]
    end

    ST & KJ & FB & WJ & KT & FR --> N8N & CRON
    N8N & CRON --> FL & EL & OL
    FL --> FT
    EL --> ET
    OL --> OT
    FT & ET & OT & CT --> SUM & FIN & ADS & CHR
    SUM & FIN & ADS & CHR --> MC & RC & FIL
    CW --> CHAT
    CHAT -->|Query Classification| SUM & FIN & ADS
    CHAT -->|DeepSeek| CW
```

---

## 5. GodlyDeeds

**A full-stack AI-powered Bible study platform with multi-modal AI (text, voice, podcast generation), community features, and cross-platform mobile deployment via Capacitor.**

### The Problem
Bible study tools are either overly academic or surface-level. None leverage AI for personalized, multi-modal spiritual growth.

### The Solution
AI generates personalized daily studies, two-host podcasts with ElevenLabs voices, and real-time voice conversations via Gemini Live — all wrapped in a community platform with Stripe subscriptions and iOS/Android apps.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Study Generation | Groq (Meta Llama 4 Scout 17B) | Daily personalized Bible studies |
| Podcast Engine | Groq (script) + ElevenLabs (2 voices) | Two-host conversational audio |
| Voice Chat | Google Gemini 2.0 Flash + Hume AI | Real-time voice interaction |
| Fact Checking | Groq | Theological accuracy validation |
| Memory System | Custom study tracking | Adaptive learning personalization |

### Key Dependencies
`next@15` `react@19` `drizzle-orm` `@google/genai` `groq-sdk` `openai` `stripe` `better-auth` `resend` `@capacitor/core` `framer-motion` `zod` `tailwindcss`

### System Diagram

```mermaid
graph TB
    subgraph Client["Client Layer"]
        WEB["Web Browser<br/>Next.js 15"]
        IOS["iOS App"]
        AND["Android App"]
        CAP["Capacitor 7.4<br/>Native Bridge"]
    end

    subgraph Auth["Authentication"]
        BA["Better Auth 1.2.7<br/>Email/OTP/OAuth"]
    end

    subgraph Services["AI Service Layer"]
        STUDY["Daily Study<br/>Service<br/>Groq Llama"]
        POD["Podcast Service<br/>Groq + ElevenLabs<br/>2 Host Voices"]
        VOICE["Voice Services<br/>Gemini Live +<br/>Hume AI"]
        FACT["Fact Checker<br/>Groq"]
        MEM["Study Memory<br/>Adaptive Learning"]
    end

    subgraph AI["AI Providers"]
        GROQ["Groq API<br/>Llama Models"]
        GEM["Google Gemini<br/>2.0 Flash"]
        EL["ElevenLabs<br/>Voice Synthesis"]
        HM["Hume AI<br/>Voice Chat"]
        OAI["OpenAI<br/>TTS Fallback"]
    end

    subgraph Data["Data Layer"]
        PG[("Vercel Postgres<br/>Drizzle ORM")]
        BLOB["Vercel Blob<br/>Audio/Media"]
        KV["Vercel KV<br/>Cache"]
    end

    subgraph Pay["Monetization"]
        STRIPE["Stripe<br/>Subscriptions"]
    end

    WEB & IOS & AND --> CAP
    CAP --> BA
    BA --> STUDY & POD & VOICE
    STUDY --> GROQ
    STUDY --> FACT --> GROQ
    POD --> GROQ
    POD --> EL
    VOICE --> GEM & HM
    STUDY & POD --> PG
    POD --> BLOB
    STUDY --> KV
    MEM --> PG
    BA --> STRIPE
```

---

## 6. VibeCode Audit

**An AI-powered web security scanner that crawls landing pages, discovers auth flows, maps post-auth surfaces, and generates narrative security reports — purpose-built for auditing AI-generated ("vibe-coded") applications.**

### The Problem
AI-generated apps ship fast but often contain predictable security flaws (hard-coded secrets, client-side auth, exposed APIs). Traditional scanners miss these patterns.

### The Solution
A sequential agent pipeline: Discovery -> Auth Analysis -> Content Analysis -> Vulnerability Scanning -> AI Narrative Report. Email-gated access captures leads while delivering actionable security insights.

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Analysis Agent | Groq (llama-3.3-70b-versatile) | Narrative security scoring & recommendations |
| Scoring Engine | Rule-based severity weighting | Deterministic 1-10 security score |
| Vibe-Code Scanner | Custom heuristics | Detects AI-generated app anti-patterns |
| Report Generator | LLM + HTML templating | Business-focused security reports |

### Key Dependencies
**Backend:** `express` `@trpc/server` `drizzle-orm` `@neondatabase/serverless` `bullmq` `ioredis` `groq-sdk` `resend` `zod` `@upstash/ratelimit`
**Frontend:** `next@14` `react@18` `@tanstack/react-query` `@trpc/react-query` `framer-motion` `react-hook-form` `tailwindcss`

### System Diagram

```mermaid
graph TB
    subgraph Client["Frontend (Next.js 14)"]
        FORM["URL Submission<br/>Form"]
        TERM["War Room<br/>Terminal View"]
        GATE["Email Gate<br/>Verification"]
    end

    subgraph Backend["Express + tRPC Backend"]
        API["tRPC Router"]
        Q["BullMQ<br/>Job Queue"]
        SSE["SSE Stream<br/>Real-Time Status"]
    end

    subgraph Pipeline["Agent Pipeline"]
        CRAWL["Crawler Agent<br/>URL + HTML"]
        EXTRACT["Extractor Agent<br/>Headers + Scripts"]
        AUTH["Auth Discoverer<br/>Login Flows"]
        VULN["Vulnerability<br/>Scanner<br/>OWASP + Vibe-Code"]
        DEEP["Deep Security<br/>Analyzer"]
        AI["Groq AI Agent<br/>Narrative Analysis"]
        RPT["Report Generator<br/>HTML Output"]
    end

    subgraph Storage["Data Layer"]
        REDIS[("Redis/Upstash<br/>Job State + Cache")]
        NEON[("Neon PostgreSQL<br/>Reports + Leads")]
    end

    subgraph External["External Services"]
        GROQ["Groq API<br/>llama-3.3-70b"]
        RESEND["Resend<br/>Email"]
    end

    FORM --> API
    API --> Q
    Q --> CRAWL --> EXTRACT --> AUTH --> VULN --> DEEP --> AI --> RPT
    AI --> GROQ
    RPT --> REDIS & NEON
    CRAWL & EXTRACT & AUTH & VULN & DEEP --> SSE
    SSE --> TERM
    GATE --> API
    API --> RESEND
    API --> REDIS & NEON
```

---

## 7. AI Systems Academy

**A SaaS landing page for an AI education subscription with Stripe payments, AI-powered interactive framework forms (6 strategic frameworks), automated email sequences, and a launch pack product.**

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Framework AI | Groq (Llama 3.3-70B) | Intelligent question generation for 6 frameworks |
| Launch Pack AI | Groq | Custom build blueprint generation |
| Email Automation | Resend + Cron triggers | 7-day drip sequences + flash sales |

### Key Dependencies
`next@15` `react@19` `stripe` `resend` `@neondatabase/serverless` `@vercel/blob` `framer-motion` `react-hook-form` `zod` `recharts` `tailwindcss`

### System Diagram

```mermaid
graph TB
    subgraph Frontend["Next.js 15 Landing Page"]
        LP["Landing Page<br/>Pricing + Video"]
        FW["6 Framework Forms<br/>Typeform-Style"]
        PACK["Launch Pack<br/>Survey + Checkout"]
    end

    subgraph API["API Routes"]
        CO["/api/checkout<br/>Stripe Sessions"]
        FD["/api/framework/draft<br/>Auto-Save"]
        FA["/api/framework/ai-generate<br/>Groq AI"]
        WH["/api/webhooks/stripe"]
        EM["/api/email-sequence"]
    end

    subgraph Services["External Services"]
        STRIPE["Stripe<br/>Subscriptions"]
        GROQ["Groq API<br/>Llama 3.3-70B"]
        RESEND["Resend<br/>Email + Broadcasts"]
        NEON[("Neon PostgreSQL")]
        BLOB["Vercel Blob<br/>Assets"]
    end

    LP --> CO --> STRIPE
    STRIPE --> WH --> NEON & RESEND
    FW --> FD --> NEON
    FW --> FA --> GROQ
    PACK --> CO
    EM --> RESEND
```

---

## 8. AI Workbooks

**A multi-workbook platform serving 8+ interactive HTML workbooks with persistent storage, AI text-to-speech, and embedded AI chat assistants — all from a single Vercel deployment.**

### AI System Architecture

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Text-to-Speech | OpenAI gpt-4o-mini-tts (12 voices) | Pre-generated + fallback runtime TTS |
| Chat Assistant | DeepSeek (deepseek-chat) | Context-aware workbook advisor |
| Data Isolation | HMAC-SHA256 tokens | Per-user per-workbook security |

### Key Dependencies
`@vercel/blob` `cheerio` `OpenAI REST API` `DeepSeek REST API`

### System Diagram

```mermaid
graph TB
    subgraph Client["HTML Workbooks (8+)"]
        WB["Wealth Workbook"]
        WT["Wealth Tracker"]
        OT["Options Trading"]
        AI["AI Agentic Systems"]
    end

    subgraph API["Vercel Serverless (Node.js)"]
        SAVE["/api/workbook/save"]
        LOAD["/api/workbook/load"]
        TTS["/api/tts"]
        CHAT["/api/chat"]
    end

    subgraph Storage["Storage"]
        BLOB["Vercel Blob<br/>Per-User JSON"]
        AUDIO["Static Audio<br/>Pre-Gen MP3s<br/>CDN"]
    end

    subgraph AI["AI Services"]
        OAI["OpenAI<br/>gpt-4o-mini-tts"]
        DS["DeepSeek<br/>deepseek-chat"]
    end

    WB & WT & OT & AI --> SAVE & LOAD & TTS & CHAT
    SAVE & LOAD --> BLOB
    TTS --> AUDIO
    TTS -->|Fallback| OAI
    CHAT --> DS
```

---

## Technical Competency Summary

### Languages & Frameworks
**Python** (FastAPI, LangGraph, LangChain, Pandas, NumPy) | **TypeScript** (Next.js, React, React Native, Express, tRPC) | **JavaScript** (Chrome Extensions, Vanilla JS)

### AI/ML & LLM
Groq | Anthropic Claude | OpenAI | DeepSeek | Google Gemini | ElevenLabs | Hume AI | LangGraph | LangChain | mem0 | TA-Lib | SciPy | Playwright MCP | Model Context Protocol

### Databases & Infrastructure
PostgreSQL (Neon) | Redis | Drizzle ORM | Vercel (Blob, KV, Cron) | Railway | Docker | BullMQ | n8n

### APIs & Integrations
Stripe | Resend | Alpaca Markets | Google Sheets/Drive/Gmail | Notion | Slack | Kajabi | Facebook Ads | Close CRM

### Architecture Patterns
Multi-Agent Orchestration | Microservices | Serverless | Hub-and-Spoke | Event-Driven (Redis Pub/Sub) | Pipeline + Agent | ETL Orchestration | Real-Time Streaming (WebSocket/SSE)

---

*Generated from private repositories — code available upon request during interview process.*
