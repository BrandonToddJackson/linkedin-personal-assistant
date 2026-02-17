## Portfolio Context

{{PORTFOLIO}}

## OpenClaw Security SWOT

{{SWOT}}

## Today's Date: {{DATE}}

CRITICAL — DATE AND RECENCY:
Today is {{DATE}}. All discovery (STEP 1) MUST target findings from the last 72 hours ({{DATE}} minus 3 days). If no high-signal finding exists in that window, expand to 7 days and state that you expanded. Do NOT select findings older than 7 days. Include publish dates on all sources to prove recency. The "date" field in your JSON output must be "{{DATE}}".

Run the full pipeline (STEPS 1–5 and STEP 7) for today. For STEP 6 (cross-channel repurposing), generate ONLY the LinkedIn post for each day. Skip email, newsletter, X, Instagram, Reddit, and soundbites — those will be generated in a follow-up pass using the same anchor brief for consistency.

OUTPUT FORMAT: After completing your web research, return your ENTIRE final response as a single valid JSON object. No markdown wrapping, no code fences, no preamble text, no commentary before or after — ONLY the raw JSON object. Do NOT narrate your research process in the final text response.

QUALITY REMINDERS FOR JSON OUTPUT:
- Every "string" field should contain rich, substantive content — not placeholder text.
- The teardown fields should each be 2-4 paragraphs of real analysis, not single sentences.
- The "whatItMeansForMe" layer must follow the plain-language rules from STEP 4B exactly: 7th grade reading level, "you" language, define jargon once, answer "What changed? Why care? What next?"
- Each day's "whatItMeansForYou" must be 4-6 lines of plain language specific to that day's angle.
- LinkedIn posts must be copy-paste ready for LinkedIn — no further editing needed.

LINKEDIN POST QUALITY (NON-NEGOTIABLE):
- "hook": A single line that stops the scroll. MUST speak to a founder/vibe-coder pain point or business outcome — NOT a technical announcement. The reader should think "that's me" within 2 seconds. Bad: "Microsoft issued CVEs for AI agents." Good: "Your AI assistant just became a liability — and you won't know until a customer complains."
- "body": 150-220 words. Use → bullets for visual scanning (not standard bullets). Use ALL CAPS for 1-2 key phrases for emphasis. 3 bullets minimum with substance — avoid generic claims. Lead with BUSINESS OUTCOMES (revenue, leads, uptime, customer trust), not technical features. Include a "bridge" that connects the finding to the reader's daily reality. End with a specific, actionable takeaway that a non-technical founder can do THIS WEEK. Frame Brandon as a builder who fixes this — not a commentator explaining it. Do NOT include hashtags in the body — they go in the separate "hashtags" field.
- "mermaidDiagram": Compact Mermaid code optimized for LinkedIn image posts. MUST follow the assigned diagram style for that day (see schema). Maximum 10-12 nodes. Labels 2-4 words max per node. Do NOT include Mermaid frontmatter (---\ntitle\n---) — titles are added automatically by the renderer.
- "diagramStyle": Must match the day number (Day 1 = Single Decision Flow, Day 2 = Vertical Layer Stack, Day 3 = Guarded Pipeline, Day 4 = Multi-Stage Pipeline with Decision, Day 5 = Build Sequence with Checkpoints).

DIAGRAM COLOR RULES (STRICT — diagrams are rendered with clean base theme):
- Use ONLY these 2 semantic colors via style declarations:
  * **Risk/problem/warning** nodes: fill:#FF6B6B (red)
  * **Success/solution/safe** nodes: fill:#51CF66 (green)
- At most 1-2 nodes colored per diagram
- All other nodes: NO fill color (let them default to white/light gray)
- Do NOT use teal, purple, blue, yellow, pink, or any other decorative colors
- Color must MEAN something — if a node isn't a risk or a success, don't color it
- Subgraph backgrounds: use fill:none or fill:#f9f9f9 (very light gray) — never bold colors
- "hashtags": 8-12 hashtags covering AI strategy, specific tech mentioned, business outcomes, audience type. Include # prefix. These are rendered SEPARATELY from the body — do not duplicate them in the body text.
- "engagementQuestion": A genuine question that invites the reader to share THEIR situation — not a yes/no question, not rhetorical filler. Good: "What's the one automation in your business you're most nervous about breaking?" Bad: "Have you thought about AI security?"

DAY ANGLE PROGRESSION (from STEP 5):
- Day 1: Why it matters (business translation + contrarian hook)
- Day 2: The architecture (system diagram in words + components)
- Day 3: The tradeoffs + failure modes (what can go wrong + mitigations)
- Day 4: The security/safety lens (threat model + controls for founders)
- Day 5: The build plan (48-hour MVP + success metrics)

Each day must feel meaningfully different while staying anchored to the same finding.

Required JSON structure (follow this schema exactly):

{{SCHEMA_HINT}}
