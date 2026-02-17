# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Repo Is

A **prompt-and-context toolkit** for generating AI-focused LinkedIn content campaigns. It ships context documents (portfolio, security research, engineering rules, content pipeline prompts) that work with Claude, Zapier MCP, and social scheduling tools to produce 5-day cross-channel campaigns. Designed for open-source use — anyone can fork, swap in their own portfolio/audience context, and run the same pipeline.

**Origin**: Built by Brandon Jackson as an AI Systems Architect content workflow targeting non-enterprise coaches/founders/educators ($90k+ MRR, Kajabi/Skool/ClickFunnels).

## Repository Structure

```
context/
  content-instructions.md    # Full 5-Day Anchor Campaign prompt/pipeline
  brandon-portfolio.md       # Technical portfolio (8 projects, architectures)
  openclaw-repomix.md        # OpenClaw codebase reference (repomix export)
  openclaw-swot.md           # OpenClaw security SWOT + top 10 vulns + hardening checklist
  ai-constraints.mdc         # AI agent development constraints/rules
  first-principles.mdc       # First principles design methodology
  observability-first-ai-agents.mdc  # Observability rules for agent dev
  publer-automation.md       # (placeholder) Publer social scheduling
  Resume_brandon_t_jackson_2026-2.pdf  # Current resume
```

## How This Repo Is Used

The primary workflow is generating weekly LinkedIn/cross-channel content campaigns:

1. **content-instructions.md** is the master prompt — a 7-step pipeline that discovers high-signal AI news, scores it, produces a technical teardown, and generates a 5-day campaign across LinkedIn, email, newsletter, X, Instagram, and Reddit.

2. **brandon-portfolio.md** provides project context (GrowthOS multi-agent system, Hint AI trading signals, Jearny AI job automation, BI platform, GodlyDeeds, VibeCode Audit, AI Academy, AI Workbooks) for positioning and credibility.

3. **openclaw-swot.md** is a security-focused SWOT analysis of the OpenClaw project (204k+ stars, TypeScript/Node.js local-first personal AI assistant). This directly informs Brandon's "OpenClaw-as-a-service" offering and security-focused content positioning.

4. The `.mdc` files are Cursor-style rules that define Brandon's engineering philosophy — referenced for technical content accuracy and consistency.

## Key Audience & Positioning Context

- **Target audience**: Non-enterprise coaches/founders/educators with small teams, $90k+ MRR
- **Pain points**: Founder bottleneck, manual lead handling, vibe-coded app technical debt
- **Brandon's role**: Technical filter/translator, fractional CTO, AI agent developer
- **Key offerings**: Voice AI lead qualification (post-paid-ads), secure personal assistants (OpenClaw-as-a-service)
- **Content voice**: Strong POV, contrarian framing, architecture over announcements, plain language for non-technical founders
- **Security angle**: A core differentiator — Brandon positions "access control before intelligence" as the design principle for AI agents, backed by real vulnerability analysis

## OpenClaw Context

OpenClaw is central to the "secure personal assistant" half of Brandon's offering. Key facts for content:

- **What it is**: Local-first personal AI assistant (TypeScript/Node.js ≥22), 204k+ GitHub stars, supports WhatsApp, Telegram, Slack, Discord, Signal, iMessage, voice (ElevenLabs), browser control, multi-agent routing, Docker sandboxing
- **Security posture (Feb 2026)**: 10 GHSA advisories published Feb 14-16, 2026 — RCE via approval bypass, tool escalation, auth bypass in sandbox browser, path traversal, SSRF, LFI, shell injection, OAuth state bypass, unvalidated PID kill
- **Broader threats**: ~12-15% of ClawHub skills historically contained malware; prompt injection leading to tool abuse; hundreds of thousands of exposed gateway instances found publicly reachable
- **Brandon's differentiation**: "Secure-by-default" hardened version — strict allowlists, mandatory sandboxing, formal approval flow verification, built-in skill scanning
- **Hardening principles** (from `openclaw-swot.md`): Treat every inbound message/path/param/skill as hostile; strip client-controlled approval fields; sandbox by default (Docker/gVisor); bind gateway to loopback only; per-tool ACLs with operator confirmation; manual skill code review before install
- **Content angle**: Use OpenClaw's vulnerability wave as proof that "vibe-coded" AI agents ship fast but break dangerously — positioning Brandon as the person who builds them safely

## External Integrations

This repo works alongside:
- **Zapier MCP tools** for Google Sheets (content calendar tracking), Gmail, and Front.app
- **Publer** for social media scheduling
- Content is generated for: LinkedIn, Email/Newsletter, X, Instagram carousels, Reddit

## Content Generation Rules

When generating campaign content from `content-instructions.md`:
- Each campaign anchors on ONE high-signal finding (architecture > announcements)
- Signal scoring uses a 5-dimension rubric (A-E, /25 total)
- All content requires a "What it means for you" plain-language block
- LinkedIn posts must include Mermaid diagrams (each day uses a different diagram style)
- Each day's content needs: teaching point, proof point, action, CTA
- No fluff, no "AI is changing everything" — explain the system, not the headline

## Open Source Readiness

This project is intended for public release. The following must be addressed before and during open-sourcing.

### Files to Create Before Public Release

| File | Purpose |
|------|---------|
| `README.md` | What the project does, quickstart, how to customize for your own audience/niche |
| `LICENSE` | Choose a license (MIT or Apache 2.0 recommended for maximum adoption) |
| `.gitignore` | Exclude `.DS_Store`, `.env`, `*.pdf` (resume), IDE files, OS files |
| `CONTRIBUTING.md` | How to contribute: forking, PR process, what counts as a good contribution |
| `CODE_OF_CONDUCT.md` | Standard Contributor Covenant or similar |
| `.env.example` | Template showing required env vars (Zapier keys, API tokens) without real values |

### Personal/Sensitive Content Audit

Before going public, review and redact or generalize:

- **`Resume_brandon_t_jackson_2026-2.pdf`** — Remove or move to a private location. Do not commit personal resumes to public repos.
- **`brandon-portfolio.md`** — Either generalize into a `portfolio-example.md` template, or keep as a reference example with a note that users should replace with their own.
- **`content-instructions.md`** — Contains Brandon-specific positioning (fractional CTO, OpenClaw-as-a-service). Refactor into a parameterized template where users fill in their own role/niche/audience, or ship as an example with a separate `content-instructions.template.md`.
- **Any API keys, tokens, or account-specific IDs** in Zapier/MCP configs — ensure none are committed. Use `.env` + `.gitignore`.
- **`.DS_Store` files** — Already present in the repo. Add to `.gitignore` and remove from tracking.

### Repository Initialization

The repo currently has no git history. Before open-sourcing:
1. `git init` and create an initial commit with clean state (after redaction)
2. Verify no secrets in any committed file (`git log -p` review or use `detect-secrets`/`trufflehog`)
3. Set up a GitHub repo with description, topics (e.g., `linkedin`, `content-automation`, `ai-agents`, `claude`, `prompt-engineering`), and a social preview image

### Making It Forkable

For others to actually use this project, the content pipeline needs to be **parameterizable**:

- Extract hardcoded audience/niche/role references into a single `config.md` or `my-context.md` file that users replace
- Document which files are "swap with your own" vs "use as-is"
- Add a quickstart section in README: "1. Fork → 2. Replace `context/` files with your own → 3. Run the campaign pipeline with Claude"

### Ongoing Maintenance

- **Issue templates**: Bug report + feature request templates in `.github/ISSUE_TEMPLATE/`
- **Changelog**: Keep a `CHANGELOG.md` for notable changes (especially prompt pipeline updates)
- **Versioning**: Tag releases when the content pipeline or context structure changes meaningfully
- **Security policy**: Add `SECURITY.md` — especially relevant given the OpenClaw security content angle. Specify how to report if someone finds a way to exfiltrate secrets via the prompt pipeline
