# Speaker notes: Beyond the LLM

Deck: `deck/index.html`. Per-slide cues are also in the presenter view (press **P**).
Run it from a local server so the presenter window stays in sync:

```sh
cd deck && python3 -m http.server 8765 --bind 127.0.0.1
# open http://127.0.0.1:8765, press P for the presenter view, F for fullscreen on the audience window
```

Keys: → / Space next step · ← back · **O** skip or show ⊕ optional modules · **B** black screen · `12` Enter jumps to slide 12 · `?` help.
For the 75-minute version, press **O** once before you start: the ⊕ optional modules and the appendix are skipped.

---

## The first two minutes (word for word)

**[Slide 1, title. Don't introduce yourself. Click straight away.]**

**[Slide 2]**
"Quick question before anything else.
When you type something into Claude Code, or Codex, or Cursor, and you press Enter…
*(click)*
…who presses Enter the second time?"

*(Wait. Let two or three people answer. Don't correct anyone.)*

"Hold on to your answer. In about ten minutes you'll know exactly who. You'll have seen the code that does it."

**[Slide 3, live]**
"Here's a tiny project. An online chai shop. One test is failing. With a 10% discount the total should be
1,330 rupees, and we're getting minus ten thousand five hundred. We are paying customers to drink our chai.

First, I give this to the model directly. No tools, just the API."

*(Run `node 01-chat.ts`. Read one sentence of the answer out loud.)*

"It's a good answer. It's also a guess. It has never seen my repo. It can't open a file.

Now the same model, inside Claude Code."

*(Run it. Let the room watch it run the tests, read the file, fix it.)*

"Same model. Very different result. The difference is everything *around* the model.
That's what the next hour is about.

I'm Ans. I build full-stack products for a living, and lately I've been obsessed with this question: what is actually
happening inside these agents? Today we're going to build one, break it, and look at the engineering that fixes it."

---

## Cues for the rest

| Slide | Time | Cue |
|---|---|---|
| 4 Map | 2:30 | Explain the corner tags: same problem at three depths. |
| 5 Act 1 | 5:00 | "An agent is a while loop." Pause. "Let me prove it." |
| 6 Loop diagram | | Model can only *ask*. Point at the red arrow: the answer to the opening question. |
| 7 Code | | Open `02-agent.ts` in the editor. Run it. Point at the growing token counter. "That's an agent." |
| 8 Three parts | | "If that's all it is, why is Claude Code a whole product? Because this version is dangerously naive." |
| 9 Game | | Hands up A/B/C/D at each step. Land: *you could only decide from what's in the window.* |
| 10 Amnesia | | "What happens when this diary hits a million tokens?" |
| 11 Act 2 | 15:00 | Energy up. |
| 12 Failures | | One recording per card (or describe it). Card 3 calls back to option D. |
| 13 Diff | | Every ★ in `03-harness.ts` is a lesson. |
| 14 Jobs | | 2 minutes. Data first, then where the work moved, then the four boxes (each is an act still to come), then the line. |
| 15 Act 3 | 22:00 | Karpathy: context engineering over prompt engineering. |
| 16–17 /context | | Poll, then live `/context`. Reveal the 179.5k dashed bar last. |
| 18–20 | | Three schools · memory files · compaction and sub-agents. |
| 22 KV-cache | | Callback to amnesia: re-sending is cheap only if the prefix doesn't change. |
| 24 Context rot | | Say out loud that the curve is a sketch, not their data. |
| 25 Act 4 | 40:00 | `npm run reset` in demo-repo *before* this slide. |
| 26 Injection | | 02-agent runs the README script → `cat /tmp/pwned-by-readme.txt`. Then 03-harness asks. If the model refuses: "Your security shouldn't depend on the model's mood." |
| 27 Trifecta | | Private data + untrusted content + a way to send data out. The danger is having all three in one agent. |
| 28 Act 5 | 50:00 | If behind, skip module D (press O). |
| 30–31 Benchmarks | | "In which harness, and at what cost?" Mention the different-samples caveat on 31. |
| 32 METR | | "Who here would refuse to code without AI for a week?" |
| 35–36 This month | | Don't review the products; map them to the acts. Slow down for the callback line. |
| 37 Map + vote | 57:00 | Write down the winning box: that's the next session. |

---

## The last minute (word for word)

**[Slide 36, after the table]**
"At the start I asked who presses Enter the second time. Now you know: a loop does. Twenty lines of it.

But look at what shipped this month. Duet, dots, Grok Bot. They watch your inbox and your calendar.
So nobody presses Enter the *first* time anymore. An email arriving does.

And every one of them ships with approval gates, because an agent that reads your email and can send messages
has the whole lethal trifecta. That's Act 4, sold as a product feature."

**[Slide 37, vote]** *(Run the vote. Don't rush it.)*

**[Slide 39, final]**
"Here's what I want you to leave with.
The model is incredible, and it's the part you *don't* build.
Everything you saw today, the context, the tools, the permissions, the evaluation, the cost, is engineering.
Real engineering, that real engineers are needed for.

An agent is a while loop.
*(pause)*
Everything else is engineering.

Thank you. Questions?"

*(Stop talking after "engineering". Let it land before "Thank you".)*

---

## Before Saturday 12:00

- [ ] Live API access for `mini-agent` (Pro has no API credits: Console credit, or someone else's key), then rehearse 01, 02 and the injection run
- [ ] Record fallbacks of every live run, plus the four Act-2 failures for slide 12
- [ ] Morning of: re-check Terminal-Bench 4.0 (Vals + official) and Duet/dots/Skydive availability; update slides 30 and 35
- [ ] Fresh `/context` on a clean demo profile; update the numbers on slide 17
- [ ] Check the Opus 5.5 cache price (module B)
- [ ] Repo link or QR on slide 38 (github.com/Muhammad-AnasKhan/tech-talks)
