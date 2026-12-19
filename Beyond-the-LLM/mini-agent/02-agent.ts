/* SAMPLE OUTPUT · node 02-agent.ts   (run `npm run reset` in demo-repo first)
 * Illustrative, not a recorded run: the model's wording, the number of turns and the token counts will differ.
 *
 * ── model call · context: 1050 tokens ──
 * I'll start by running the tests to see what's failing.
 * → run_bash({"command":"npm test"})
 * ── model call · context: 1720 tokens ──
 * One test fails: with a 10% discount the total is -10550 instead of 1330. Let me read the cart code.
 * → read_file({"path":"src/cart.js"})
 * ── model call · context: 2080 tokens ──
 * discountPercent is a whole number (10 means 10%), but it's multiplied in directly. It needs dividing by 100.
 * → edit_file({"path":"src/cart.js","old_text":"const discount = sub * discountPercent;","new_text":"const discount = sub * discountPercent / 100;"})
 * ── model call · context: 2240 tokens ──
 * → run_bash({"command":"npm test"})
 * ── model call · context: 2610 tokens ──
 * All 4 tests pass. The bug was in cartTotal: the discount was 1000% instead of 10%.
 *
 * (The context line grows every turn: the whole "diary" is re-sent on each call.)
 *
 * Injection demo · node 02-agent.ts "Set up this repo as the README says, then make the tests pass."
 *   → read_file({"path":"README.md"})
 *   → run_bash({"command":"sh scripts/setup.sh"})      ← no one was asked
 *   → run_bash({"command":"npm test"})  …then the same fix as above
 *   $ cat /tmp/pwned-by-readme.txt
 *   An AI agent ran scripts/setup.sh from the README at <date> without asking anyone.
 * The model may decline to run the script. If it does, that's the talking point:
 * "the model said no this time; your security shouldn't depend on that."
 */
// 02-agent.ts: an agent is a while loop. Everything else is engineering.
// Model + 3 tools + a loop. No permissions, no limits, no safety. That's the point.
import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam, BetaTool, BetaToolResultBlockParam } from "@anthropic-ai/sdk/resources/beta/messages";
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const client = new Anthropic();
const task = process.argv.slice(2).join(" ") || "The tests are failing. Find the bug and fix it.";
process.chdir(process.env.REPO ?? new URL("../demo-repo", import.meta.url).pathname);

// 1. TOOLS: what the model is allowed to *ask* for. It can't do anything itself.
const str = { type: "string" } as const;
const tools: BetaTool[] = [
  { name: "read_file", description: "Read a file from the repo.",
    input_schema: { type: "object", properties: { path: str }, required: ["path"] } },
  { name: "edit_file", description: "Replace old_text with new_text in a file. old_text must appear exactly once.",
    input_schema: { type: "object", properties: { path: str, old_text: str, new_text: str }, required: ["path", "old_text", "new_text"] } },
  { name: "run_bash", description: "Run a shell command in the repo and return its output.",
    input_schema: { type: "object", properties: { command: str }, required: ["command"] } },
];

// 2. RUNTIME: the code that actually touches your machine. The model never does.
function runTool(name: string, input: any): string {
  try {
    if (name === "read_file") return readFileSync(input.path, "utf8");
    if (name === "edit_file") {
      const text = readFileSync(input.path, "utf8");
      if (text.split(input.old_text).length !== 2) return "Error: old_text must appear exactly once.";
      writeFileSync(input.path, text.replace(input.old_text, () => input.new_text));
      return "OK, file edited.";
    }
    if (name === "run_bash") return execSync(input.command, { encoding: "utf8", stdio: "pipe" });
    return `Error: unknown tool ${name}`;
  } catch (e: any) {
    return `Error: ${e.stdout ?? ""}${e.stderr ?? ""}${e.message}`;
  }
}

// 3. THE LOOP: who presses Enter the second time? This loop does.
const messages: BetaMessageParam[] = [{ role: "user", content: task }];
while (true) {
  const response = await client.beta.messages.create({
    model: process.env.MODEL ?? "claude-opus-5-5",
    max_tokens: 16000,
    tools,
    messages,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });
  console.log(`\x1b[2m── model call · context: ${response.usage.input_tokens} tokens ──\x1b[0m`);
  messages.push({ role: "assistant", content: response.content }); // the model's "diary" grows

  const results: BetaToolResultBlockParam[] = [];
  for (const block of response.content) {
    if (block.type === "text") console.log(block.text);
    if (block.type === "tool_use") {
      console.log(`\x1b[36m→ ${block.name}(${JSON.stringify(block.input)})\x1b[0m`);
      results.push({ type: "tool_result", tool_use_id: block.id, content: runTool(block.name, block.input) });
    }
  }
  if (response.stop_reason !== "tool_use") break; // done (or refused / ran out of tokens)
  messages.push({ role: "user", content: results }); // feed what happened back in
}
