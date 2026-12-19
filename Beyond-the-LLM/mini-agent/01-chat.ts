/* SAMPLE OUTPUT · node 01-chat.ts
 * Illustrative, not a recorded run: the model's wording, the number of turns and the token counts will differ.
 *
 * I'd be happy to help, but I can't see your repository. Could you paste:
 *   1. the failing test output (the full error message),
 *   2. the test file, and
 *   3. the code it tests?
 * In the meantime, common causes of failing tests are off-by-one errors, wrong units
 * (for example a percentage used as a whole number), async code that isn't awaited...
 *
 * [stop_reason: end_turn · input tokens: 22]
 *
 * The point on stage: a good answer, and still a guess. It has never seen the repo.
 */
// 01-chat.ts: the model on its own. No tools, no loop, no access to anything.
// Cold open: "fix the failing test in my repo" → it can only guess, because it has never seen the repo.
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const prompt = process.argv.slice(2).join(" ") || "The tests in my repo are failing. Find the bug and fix it.";

const response = await client.beta.messages.create({
  model: process.env.MODEL ?? "claude-opus-5-5",
  max_tokens: 4000,
  messages: [{ role: "user", content: prompt }],
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default", // if the model declines, the API retries on a fallback model
});

for (const block of response.content) if (block.type === "text") console.log(block.text);
console.log(`\n[stop_reason: ${response.stop_reason} · input tokens: ${response.usage.input_tokens}]`);
