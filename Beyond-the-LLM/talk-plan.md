# Beyond the LLM: The Engineering Behind Modern AI Agents
*From context engineering and agent runtimes to autonomous coding systems.*

Dev Weekends Technical Talks · Sat 19 Dec 2026, 12:00 PKT · 75-min slot (material sized for 120, cuttable)

---

## 1. The spine

**Thesis:** *An agent is a while loop. Everything else is engineering.*

**Second law:** *The harness decides what the model sees. What it sees decides what it does.*

**Opening question:** *When you type into Claude Code and press Enter… who presses Enter the second time?*

**The method:** build a tiny real agent on stage (real model, real tools). It works. Then we push it until it
breaks, and every break opens one engineering discipline. Products are examples, never the agenda.

**The emotional arc:**
1. Curiosity: "wait, it's *just* a loop?"
2. Respect: "oh, *that's* why Claude Code is hard to build"
3. Agency: "I could build this; there's a whole field here and engineers are needed in it"

**Every segment has three layers** (one problem, explained at three depths, not three different examples):
- **Everyone**: the one-sentence idea plus a picture
- **Working engineers**: the mechanism (code, data flow)
- **Senior footnote**: the trade-off or number they can go and verify

---

## 2. Run of show

The core is 75 min (60 content + 15 Q&A). The ⊕ modules are optional and bring it up to 120.

| # | Min | Segment | Live / slide | Why it's there |
|---|---|---|---|---|
| 0 | 0–5 | **Cold open**: "who presses Enter the second time?" Raw API can't fix the bug; Claude Code does. | Live | Hook before intro |
| 1 | 5–15 | **Act 1: The loop.** Reveal the ~60-line TS agent, 3 tools. It fixes the bug. "That's an agent." | Live | Demystify |
| | | ↳ **"You are the model"** game: the room sees only the context window and picks the next tool call. Then "amnesia, here's your diary again." | Interactive | Statelessness clicks |
| 2 | 15–22 | **Act 2: Break it.** Context overflow, looping on the same command, "fixing" a test by deleting the assertion, truncated output that hides the exit code. | Recorded runs | Humour plus the problem list |
| | | ↳ **Skeptic beat (2 min):** "So is AI taking our jobs?" (see §4) | Slide | Address the elephant |
| 3 | 22–40 | **Act 3: Context engineering** (main deep dive) | Live + slides | The heart |
| | | • `/context` reveal (guess first). Use *my real session* numbers (§5). | Live | Wow moment #1 |
| | | • Context is RAM, not disk. Agentic search (grep/glob) vs RAG and why Claude Code moved off embeddings. Aider's repo map as the other school. | Slide | |
| | | • Memory files (`CLAUDE.md` / `AGENTS.md`): short map, not encyclopedia (OpenAI keeps theirs ~100 lines) | Slide | |
| | | • Compaction and sub-agents: buying a clean context with tokens | Slide | |
| | | • **Senior:** KV-cache: append-only, stable prefix, one changed token breaks the cache from there on (Manus) | Slide | |
| | | • **Senior:** context rot: quality drops long before the window is full (Chroma, 18 models) | Slide | |
| 4 | 40–50 | **Act 4: The runtime: tools, permissions, trust** | Live | Wow moment #2 |
| | | • **Prompt injection live:** README hides `echo pwned > /tmp/pwned`. Mini-agent obeys. Claude Code asks. | Live | |
| | | • Lethal trifecta (private data + untrusted content + a way out). The `--dangerously-skip-permissions` joke. Sandbox ≠ permission prompt. | Slide | |
| 5 | 50–57 | **Act 5: Harness → autonomy** | Slides | |
| | | • Verification is the agent's eyes (tests, typecheck, browser) | | |
| | | • **"Same model, different harness, different score"** (§3) | | Wow moment #3 |
| | | • OpenAI's 1M-line, zero-hand-written-code repo: the engineers' job became building the harness | | |
| | | • Ralph loop, background/cloud agents, parallel worktrees: where autonomy is heading | | |
| | | • **"This month": agents leave the terminal**: Grok Bot, dots, Claude Duet, Skydive. Same loop, new environment, new trigger (§4b) | Slide | Timeliness + callback |
| 6 | 57–60 | **Close:** the map of the field (each box is a future deep-dive), audience vote, final line | Slide | Curiosity plus series |
| | 60–75 | Q&A | | |

### ⊕ Optional modules (10 min each, can be cut cleanly)
- **A · Tool design / ACI**: SWE-agent file-viewer study (30 lines vs 100 vs whole file). The room votes first. Plus the bad-tool trap: "no matches" and "permission denied" both returning `[]`.
- **B · Cache economics**: input:output ≈ 100:1 for agents (Manus). Why reordering context costs money.
- **C · pass@k vs pass^k**: at 80% per run, 3 tries: 99.2% at least one passes, 51.2% all pass. Which one does your overnight job need?
- **D · Retries and idempotency**: publish timed out, retry, two PRs. Unattended agents are distributed systems.
- **E · Sub-agents and parallel agents live** in Claude Code (worktrees)

### Cut ladder (if the host eats time)
Drop in this order: Ralph/autonomy detail, senior cache slide, Aider slide, one Act-2 failure. **Never cut:** cold open,
the live loop, `/context`, prompt injection, close.

---

## 3. "The harness decides what the model sees": the benchmark angle

> **Date rule for every slide:** today is 18 Dec 2026. Each claim on a slide carries its date. Anything older than about 6 months
> is labelled as history ("back in 2025…"), not presented as the current state.

Yes, it's the same idea, and it's one of the strongest moments for seniors. **Benchmarks score model *and* harness together;
the label usually only names the model.**

**Current evidence (Aug–Dec 2026):**
- **HarnessTax** (Pan, Stoica et al., **3 Dec 2026**): 8 models × Claude Code / Codex / Pi. With Claude Fable 5 on
  Terminal-Bench 4.0, **Claude Code cost $26.26/run vs Pi $12.24 (2.1×) with no detectable success difference**. Turning on
  Codex sub-agents cost 3× more on TB 2.0 with no gain. ([arXiv 2612.05657](https://arxiv.org/abs/2612.05657))
  Caveat: their test catches a true 10-point gap only ~half the time.
- **Leaderboard audit** (**Dec 2026**): across 20 models with 3+ harness entries on Terminal-Bench, the **median gap between a model's
  best and worst harness was 13.6 points**. ([arXiv 2612.00693](https://arxiv.org/abs/2612.00693))
- **Terminal-Bench 4.0 right now** (Vals AI, **9 Dec 2026**, all models run in the *same* mini-swe-agent harness): GPT-6.3 Astra 68.7%,
  Claude Fable 5.2 and Opus 5.5 65.2%, Sonnet 5.5 64.1%. ([Vals](https://www.vals.ai/benchmarks/terminal-bench-4))
  The *official* board uses each vendor's own harness and ranks them differently: Opus 5.5 in Claude Code led at 64.85% on 5 Nov.
  **Same benchmark, two leaderboards, two different winners: the harness is the difference.** Re-check both boards on Saturday morning.
- **Same Model, Different Harness** (Lewis, **Aug 2026**): one harness, with and without trimming old tool results and
  detecting stalls. Under tight context, the version with them solved more tasks on SWE-bench Verified and Pro, and the
  unchanged treatment helped three other models too. ([arXiv 2608.26218](https://arxiv.org/abs/2608.26218))

**Twist for the room:** benchmarks reward finishing a closed task in a sandbox. Real work rewards things they don't measure:
following *your* repo's conventions, asking at the right moment, permissions, latency, recovering when you change direction.
A harness can be tuned for a leaderboard *or* for humans.

**Perception vs reality (the current version of the story):**
- History: METR's early-2025 RCT found experienced OSS devs **19% slower** with AI while believing they were ~20% faster.
- **Now (Feb–May 2026):** METR tried to re-run it and couldn't get a clean number, because **30–50% of developers wouldn't do
  some tasks without AI, even for a study**. METR now thinks the speed-up is larger than its 2025 estimate, but measuring it has become hard.
  ([METR, Feb 2026](https://metr.org/blog/2026-02-24-uplift-update/))
- The lesson isn't "AI is slow" or "AI is 10×". It's **measure, don't vibe**, and that measuring is engineering work.

**Tool-calling reliability is harness work too.** Ahmad Awais (Command Code) argues that open models like DeepSeek V4 look weak in many
agents partly because of tool-call integration errors; with fewer errors they explore more and run 12-hour sessions.
([AI Engineer talk](https://ai.engineer/talks/developing-taste-in-coding-agents-applied-meta-neuro-symbolic-rl-ahmad-awais-command-code),
[summary](https://www.startuphub.ai/news/deepseek-v4-vs-opus-ahmad-awais-on-ai-coding-taste)). Present it as one builder's view,
not an independent benchmark.

**The nuance seniors will appreciate:** a harness changes **success** *and* **cost**, and sometimes only cost.

**Slide line:** *"When someone says 'model X scores 80%', ask: in which harness, and at what cost?"*

---

## 4. The jobs question: handle it head-on (2 min, Act 2)

Don't dodge it and don't overhype it. Engineers respect data plus honesty.

1. **Name the fear with current data.** Stanford's "Canaries in the Coal Mine": the **Aug 2026 revision** reports a 19% employment
   gap for young workers in AI-exposed jobs, and **slides from Oct 2026** (payroll data through Sep 2026) still show early-career
   software developers declining. It's descriptive, not causal, and interest rates are part of the story.
   ([Stanford DEL](https://digitaleconomy.stanford.edu/publications/canaries-in-the-coal-mine/),
   [Aug 2026 update](https://digitaleconomy.stanford.edu/news/canariesaug26/))
2. **Then the twist.** OpenAI's harness-engineering team (**Feb 2026**) built ~1M lines with **zero hand-written code**. Their
   conclusion: *"the primary job of our engineering team became enabling the agents to do useful work."* Early progress was slow
   **because of the environment, not the model.** ([OpenAI](https://openai.com/index/harness-engineering/))
3. **The line:** *"Typing code is getting cheap. Knowing what to build, how to verify it, and how to engineer the system around
   the model is getting more valuable. This whole talk is about that second job."*

---

## 4b. "This month": agents leave the terminal (Act 5, ~4 min)

The last four months of launches all landed on **the same architecture as our 60-line loop**. What changed is *where* it runs
and *who presses Enter*.

| Launch | Date | What's new, in our talk's vocabulary |
|---|---|---|
| **Grok Bot** (xAI / SpaceXAI, with Cursor) | 11 Aug 2026; enterprise in Sep | Always-on agent with **its own cloud computer**; logs into apps that have no API ([xAI](https://x.ai/news/introducing-grok-bot)) |
| **OpenAI dots** | DevDay 29 Sep 2026; **Plus worldwide 2 Dec** | Always-on agents in ChatGPT, own cloud computer, password-manager sign-in, **purchases need your approval** ([TechCrunch](https://techcrunch.com/2026/12/02/openai-rolls-out-dots-agent-to-chatgpt-plus/)) |
| **Claude Duet** (Anthropic) | Preview Oct; **GA in 150+ countries ~10–11 Dec 2026** | *Proactive*: watches email and calendar, flags urgent items, **drafts for your approval**; own cloud computer and browser; runs on Opus 5.5 ([MacRumors](https://www.macrumors.com/2026/10/21/anthropic-claude-duet/), [The Decoder](https://the-decoder.com/anthropic-officially-launches-claude-duet-in-more-than-150-countries-without-a-waitlist/)) |
| **OpenAI Skydive** | **14 Dec 2026** (4 days ago), macOS, Pro | Computer use at speed: sees your screen, clicks and types, by voice; OpenAI claims 10×+ faster than its earlier computer use ([OpenAI](https://openai.com/index/meet-skydive/), [CNBC](https://www.cnbc.com/2026/12/14/openai-rolls-out-skydive-lets-users-control-computer-by-talking-to-it.html)) |

**The engineering read, mapped to our acts:**
- **Act 1 (the loop):** same loop. The *tool* changed from `run_bash` to "a whole computer" (cloud VM, or your screen in Skydive).
- **Act 3 (context):** an always-on agent needs memory across days, not turns. Anthropic's *Components of agent memory* (Nov 2026)
  is the reading here. With Skydive, the context is *screenshots*, and every frame costs tokens and latency.
- **Act 4 (trust):** an email-reading, message-sending agent has **all three legs of the lethal trifecta**. Look at what they all
  ship: **approval before purchases and sends**, and "see it, guide it, stop it". That's the permission system from Act 4 sold as a product feature.
- **The callback:** *"I asked who presses Enter the second time. With Duet and dots, nobody presses Enter the **first** time either:
  an email arriving does."*

> Product details move weekly. Keep this to one slide, date-stamp it ("as of 18 Dec 2026"), and re-check availability on Saturday morning.

---

## 5. Live demo moment: real `/context` numbers from my own session (18 Dec)

Model: Opus 5.5 · 500k window · **122k used before this conversation got big**

| What's in context | Tokens |
|---|---|
| System prompt | 10.7k |
| Built-in tools | 13.5k |
| MCP tools (loaded) | 24.8k |
| Skills | 7.3k |
| Memory files | 0.9k |
| Actual conversation | 60k |
| **MCP tools kept *out* (deferred)** | **179.5k** |
| Autocompact buffer reserved | 33k |

**The insight:** I have Gmail, Slack, Calendar, Cloudflare, browser and other tools connected, and their definitions add up to **~180k tokens**.
That's more than this whole conversation three times over. The harness **doesn't load them**. It keeps a list of names and loads a tool's schema only when
it's needed (tool search / deferred loading). *That* is context engineering, happening right now in the tool you use.
Ask the room first: "How much of the window do you think is used before I type anything?"

> Re-run `/context` in a fresh session right before the talk and use those numbers. Keep it on a demo account with no
> private connector names on screen.

---

## 6. Wall of fascinating references (for slides, the close, and your own prep)

### People to name-drop (each with one idea)
| Person | The idea to quote | Link |
|---|---|---|
| **Andrej Karpathy** | "+1 for 'context engineering' over 'prompt engineering'" (Jun 2025); *Software 3.0* talk, YC AI Startup School | [Simon Willison on it](https://simonwillison.net/2025/Jun/27/context-engineering/) |
| **Thorsten Ball** (Amp) | *"How to Build an Agent, or: The Emperor Has No Clothes"*: a code-editing agent in <400 lines of Go | [ampcode.com](https://ampcode.com/notes/how-to-build-an-agent) |
| **Simon Willison** | Coined "prompt injection" and "the lethal trifecta" | [post](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) |
| **Boris Cherny** (Claude Code) | Early Claude Code used RAG with embeddings; they moved to agentic search (grep/glob), which is simpler, always fresh, and has no index to secure | via Latent Space podcast (May 2025) |
| **Geoffrey Huntley** | The "Ralph Wiggum loop": `while true; do agent < PROMPT.md; done`, a fresh context every iteration | [The Register](https://www.theregister.com/2026/01/27/ralph_wiggum_claude_loops/) |
| **Mario Zechner** | *pi*: a deliberately minimal harness, 4 tools, tiny system prompt, built as a reaction to bloated agents | [post](https://www.mariozechner.at/posts/2025-11-30-pi-coding-agent/) |
| **Ahmad Awais** (Command Code) | Harness quality, especially tool-call reliability, lets open models (DeepSeek) run long sessions | [talk](https://ai.engineer/talks/developing-taste-in-coding-agents-applied-meta-neuro-symbolic-rl-ahmad-awais-command-code) |
| **Ryan Lopopolo** (OpenAI) | *Harness engineering*: 1M lines, zero hand-written, AGENTS.md as a ~100-line map | [openai.com](https://openai.com/index/harness-engineering/) |
| **Dex Horthy** (HumanLayer) | *12-Factor Agents*: "own your context window", agents are mostly just software | [github](https://github.com/humanlayer/12-factor-agents) |

### Facts that make people lean in
*Foundational findings from 2024–25: the ideas still hold, but on a slide say the year ("back in 2025, Manus found…").*
- Manus (**Jul 2025**; Manus is now part of Meta): **KV-cache hit rate is "the single most important metric" for a production agent**; input:output ≈ **100:1**.
  ([Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus))
- Chroma *Context Rot* (**Jul 2025**): across 18 models of that era, reliability drops as input grows, even on simple tasks.
  ([research](https://research.trychroma.com/context-rot))
- **mini-swe-agent**: ~100-line core, *bash only, no tool-calling API*, its README self-reports >74% on SWE-bench Verified. It's now the *standard neutral harness* that Vals AI uses for Terminal-Bench 4.0 (Dec 2026).
  ([repo](https://github.com/SWE-agent/mini-swe-agent))
- SWE-agent's interface study (**2024**, the origin of "agent-computer interface"): the *file viewer size* alone changed solve rate (30 lines / 100 / whole file).
  ([paper](https://arxiv.org/abs/2405.15793), check Table 3 numbers)
- Same model, different harness: a median **13.6-point** gap on Terminal-Bench (Dec 2026 audit, §3).
- **Dec 2026:** 30–50% of developers in METR's study refused to do some tasks without AI, even for science (§3).

### Fresh H2-2026 engineering posts (found by Codex CLI, so open each link before using it)
- **MCP 2026-07-28 spec**: stateless core, no init handshake, cacheable tool lists. ([blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/))
- **Cursor, token efficiency** (Sep 2026): lazy tool loading cut static tool-description tokens by 60%. This is the same idea
  as the 180k deferred tools in my `/context`. ([blog](https://cursor.com/blog/improved-token-efficiency))
- **OpenAI, Codex as a platform** (Aug 2026): the harness exposed as CLI, SDK and app server. ([blog](https://developers.openai.com/blog/codex-as-a-platform))
- **OpenAI, Inside the Codex sandbox** (Nov 2026): filesystem/network boundaries, permission profiles. Good for Act 4.
  ([post](https://openai.com/index/inside-the-codex-sandbox/))
- **Anthropic, The components of agent memory** (Nov 2026): memory consolidation across sessions ("dreaming").
  ([post](https://www.anthropic.com/research/components-of-agent-memory))
- **Cognition, Making Fable cheaper than Opus** (Jul 2026): a frontier model hands work to a cheaper sidekick, −54% cost.
  ([post](https://cognition.com/blog/making-fable-cheaper-than-opus))
- **Google Antigravity**: coordinated agents optimising TPU kernels, up to 2.69× speedups.
  ([post](https://antigravity.google/blog/autonomous-codebase-optimization-with-teamwork/))

### Open source to point people at (the "go build" slide)
- **mini-swe-agent**: read the whole agent in 5 minutes
- **pi** (Mario Zechner): a minimal, extensible harness in TS
- **Aider**: the repo map (tree-sitter symbols plus graph ranking) is the classic "fit a repo into context" design
- **OpenCode**: a full open-source terminal coding agent
- **Codex CLI** (OpenAI, open source): read the real agent loop, including output-truncation code
- **MCP spec**: how tools are discovered and called

### Primary reading (your prep, in this order)
1. Anthropic: *Building Effective Agents* → *Effective Context Engineering for AI Agents* → *Writing Effective Tools for Agents*
2. Thorsten Ball: *How to Build an Agent* (then build ours)
3. Manus: *Context Engineering for AI Agents*
4. OpenAI: *Unrolling the Codex Agent Loop* and *Harness Engineering*
5. Simon Willison: *The Lethal Trifecta*
6. Anthropic: *Effective Harnesses for Long-Running Agents* and *Demystifying Evals for AI Agents*

### Talks to watch (if time allows, at 1.5x)
- Karpathy: *Software Is Changing (Again)*, YC AI Startup School 2025
- Dex Horthy: 12-Factor Agents / context engineering talks (AI Engineer)
- Ahmad Awais: *Developing Taste in Coding Agents* (AI Engineer Code)
- Mario Zechner: *pi coding agent* (AI Engineer Europe 2026)

---

## 7. Lines worth remembering
- "An agent is a while loop. Everything else is engineering."
- "The model wakes up with amnesia every turn and re-reads its diary."
- "Context is RAM, not disk."
- "The harness decides what the model sees. What it sees decides what it does."
- "When someone says 'model X scores 80%', ask: in which harness, and at what cost?"
- "Nobody presses Enter the first time anymore. An email arriving does."
- "Typing code is getting cheap. Engineering the system around it isn't."
- "The flag is called `--dangerously-skip-permissions` for a reason."

---

## 8. What gets built next
> **Status 18 Dec:** `mini-agent/` (01-chat, 02-agent 64 lines, 03-harness) and `demo-repo/` are built and typechecked. See `DEMO.md`.
> They haven't run against the live API yet (Pro has no API credits). `deck/index.html` (43 slides, presenter view, ⊕ modules
> toggled with O) and `speaker-notes.md` are built.

1. **`mini-agent/`**: TypeScript, Anthropic SDK, ~60 lines, tools `read_file` / `edit_file` / `run_bash`, step-by-step reveal
   (v1 loop → v2 tools → v3 guard rails). Hard turn/budget cap.
2. **`demo-repo/`**: tiny project with one failing test, a poisoned README (harmless payload), and a "big file" to force
   context overflow.
3. **Recorded fallbacks** of every live run (asciinema or screen recording).
4. **`deck/`**: editable HTML, ~25 slides, diagram-heavy, ⊕ modules clearly marked, presenter notes.
5. **`speaker-notes.md`**: word-for-word first 2 min and last 1 min; cue words for everything else.

## 9. Open items
- [ ] In person, online, or both? (changes how voting and the "You are the model" game work)
- [ ] Saturday morning: re-check the Terminal-Bench 4.0 boards (official + Vals) and the Duet/dots/Skydive availability; update the date stamps
- [ ] Open each "found by Codex CLI" link before quoting it
- [ ] Fresh `/context` screenshot from a clean demo profile
- [ ] Check the text-replacement snippet that turns "Claude" into `claude --dangerously-skip-permissions`
