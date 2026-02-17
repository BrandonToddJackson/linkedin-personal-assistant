**Analysis as of 2026-02-17 15:44 UTC** (generated via Python `datetime.now().isoformat()`).  

OpenClaw (https://github.com/openclaw/openclaw) is a highly popular (204k+ stars), actively maintained (last commit today, v2026.2.15 released yesterday) local-first personal AI assistant written primarily in TypeScript/Node.js ≥22. It supports dozens of messaging channels (WhatsApp via Baileys, Telegram, Slack, Discord, Signal, iMessage/BlueBubbles, etc.), voice (ElevenLabs), visual canvas (A2UI), multi-agent routing, tools (browser control, cron, webhooks), and Docker sandboxing for non-main sessions. It runs as a Gateway daemon with optional Tailscale/SSH remote access.

While powerful and local-first by design, the project has faced a surge of security issues in early 2026 (many disclosed/patched in the past 3–4 days), largely due to its broad attack surface: untrusted messaging inputs, complex channel extensions, tool invocation paths, path/URL handling, approval flows, and third-party skill ecosystem. GitHub’s Security tab currently lists exactly 10 recent advisories (published Feb 14–16, 2026). These represent the **top 10 security vulnerabilities** as of today.

### Top 10 Security Vulnerabilities (from official GHSA advisories)

1. **GHSA-gv46-4xfq-jv58 – Critical: Remote Code Execution via Node Invoke Approval Bypass in Gateway**  
   Authenticated clients could smuggle internal approval fields (`approved=true`, `approvalDecision`) into `node.invoke` → `system.run` to bypass exec approvals. Impact: full RCE on node hosts if a gateway token leaks.  
   **Protection for your version**: Never forward raw user-controlled `params` to execution backends. Strip/allowlist only safe fields; bind approval IDs to device identity and validate `runId` against a server-side record. Disable `system.run` by default or gate behind explicit per-device elevated permissions.

2. **GHSA-943q-mwmv-hhvh – High: OC-02 Gateway /tools/invoke tool escalation + ACP permission auto-approval**  
   Tool invocation endpoint allowed escalation and auto-approval of dangerous actions.  
   **Protection**: Implement strict per-tool ACLs + explicit user/operator confirmation for any elevated or write/exec action. No auto-approval paths.

3. **GHSA-h9g4-589h-68xv – High: Authentication bypass in sandbox browser bridge server**  
   Sandboxed browser relay could be accessed without proper auth.  
   **Protection**: Enforce origin validation + token checks on all WebSocket/bridge endpoints; run browser sessions in isolated profiles/containers.

4. **GHSA-gq9c-wg68-gwj2 – High: Path traversal in browser trace/download output paths**  
   Arbitrary file writes outside temp dirs via trace/download paths.  
   **Protection**: Always canonicalize + enforce allowlisted output roots (e.g., `~/.openclaw/temp/*` only). Use OS-level sandboxing (Docker, gVisor, or macOS Seatbelt).

5. **GHSA-x22m-j5qq-j49m – High: Two SSRF via sendMediaFeishu and markdown image fetching (Feishu extension)**  
   Attacker-controlled URLs could trigger server-side requests.  
   **Protection**: Deny or proxy all external media/URL fetches through a strict allowlist + SSRF guard (e.g., block internal IPs, private ranges, metadata endpoints).

6. **GHSA-8jpq-5h99-ff5r – High: Local file disclosure via sendMediaFeishu (Feishu extension)**  
   Similar to #5 but for file reads.  
   **Protection**: Same as #5 + never accept raw local paths from untrusted sources.

7. **GHSA-rwj8-p9vq-25gv – High: LFI in BlueBubbles media path handling**  
   Attacker-supplied `mediaPath` allowed reading arbitrary files (e.g., `/etc/passwd`). Fixed by requiring explicit `mediaLocalRoots` + canonical-path checks.  
   **Protection**: For any media/file path input, require configured root directories and perform `realpath` + prefix checks. Never trust raw paths from channels.

8. **GHSA-4564-pvr2-qq4h – High: OC-28 Shell injection in macOS keychain credential write**  
   Unescaped user input in keychain CLI calls.  
   **Protection**: Never use shell for credential ops — use native APIs (`security` command via `subprocess` with list, not string) or libraries that avoid shell entirely.

9. **GHSA-7rcp-mxpq-72pj – Moderate: Chutes manual OAuth state validation bypass → credential substitution**  
   Weak OAuth state handling in some flows.  
   **Protection**: Generate cryptographically random, per-session, short-lived OAuth states and strictly validate them server-side.

10. **GHSA-jfv4-h8mc-jcp8 – Low: OC-31 Unvalidated PID Kill via SIGKILL in Process Cleanup**  
    Process cleanup accepted unvalidated PIDs.  
    **Protection**: Validate PIDs belong to your own processes (e.g., via `/proc` checks or child-process tracking) before signaling.

### Additional Major Threats (not in the current 10 GHSA but widely reported)
- **Malicious ClawHub skills** (12–15% of registry historically contained malware/keyloggers/stealers).  
- **Prompt injection** leading to tool abuse, credential exfil, or config changes (CVE-2026-25253 style 1-click RCE via WebSocket hijacking).  
- **Dependency vulns** (e.g., `tar` package arbitrary overwrite in npm installs).  
- **Exposed gateway instances** (hundreds of thousands found publicly reachable, turning the agent into an attack surface).  
- **Config/credential leakage** via infostealers or weak file perms.

### How to Protect Your Own Version (actionable hardening checklist)
Based directly on the weaknesses above and OpenClaw’s own SECURITY.md / docs:

1. **Input everywhere is hostile** — Canonicalize paths, block `..`, `~`, `/`, etc.; use allowlists for URLs, PIDs, commands, media roots.
2. **Never trust approvals or control fields from clients** — Strip them, re-attach server-side only after validation.
3. **Sandbox aggressively** — Default to Docker/gVisor for all non-main sessions; `workspaceAccess: "ro"` or `"none"`; deny `exec`/`write`/`browser` for untrusted agents.
4. **Gateway exposure** — Bind only to `loopback`; use Tailscale with identity headers or SSH tunnels; require strong auth (long random token/password); never expose publicly.
5. **DM/Channel policy** — Default `pairing` or `allowlist`; require mention in groups; isolate sessions per peer.
6. **Dependencies** — `npm audit --audit-level=high` in CI; pin exact versions; use lockfiles; run `detect-secrets`.
7. **Tool & exec gating** — Explicit per-tool allow/deny lists; no elevated tools without operator confirmation; log every exec.
8. **Third-party skills/extensions** — Manual code review or VirusTotal + static analysis before install; run in isolated processes.
9. **Prompt defenses** — Use hardened models (e.g., latest Claude Opus); system prompt with security rules; treat all links/attachments as hostile.
10. **Operational** — Run as dedicated low-privilege user; encrypt disk; rotate creds on any suspicion; implement `openclaw doctor`-style config audits; enable logging redaction.

Implement these from day one (especially #1–4) and your fork will be significantly more secure than the upstream project was in Jan/early Feb 2026.

### SWOT Analysis (of OpenClaw’s security posture, to inform your build)

**Strengths**  
- Local-first + sandboxing intent reduces cloud attack surface.  
- Rapid patching (10 advisories fixed within days).  
- Active community + docs now include a solid security guide.  
- Multi-platform with native mobile support.

**Weaknesses**  
- Extremely broad attack surface (dozens of channels, extensions, tools) led to injection/traversal/RCE bugs.  
- Security was clearly an afterthought (many issues in core invocation paths).  
- Heavy reliance on third-party skills/marketplace creates supply-chain nightmare.  
- Approval & parameter-passing logic was fragile and repeatedly bypassed.

**Opportunities**  
- Build a “secure-by-default” fork with strict allowlists, formal verification of approval flows, and mandatory sandboxing.  
- Add built-in skill scanning, automatic dependency patching, and OWASP Agentic Security Top 10 controls.  
- Monetize or open-source a hardening layer (many community projects like SecureClaw, Aegis-OpenClaw, ClawSec already exist).  
- Differentiate by targeting enterprise/government users who need audited, locked-down agents.

**Threats**  
- Continued discovery of zero-days as popularity grows (researchers are actively fuzzing it).  
- Malicious actors flooding skills marketplace or targeting exposed instances.  
- Prompt-injection arms race with ever-more-capable models.  
- User misconfiguration (default “open” policies, public exposure) amplifying any remaining bugs into full compromise.

**Bottom line for your build**: Treat every inbound message, media path, tool param, and skill as malicious. Design with the principle “access control before intelligence.” If you implement the protections above from the start, your version can avoid the entire wave of 2026 vulnerabilities that hit the original project. Happy (and safe) building! 🦞