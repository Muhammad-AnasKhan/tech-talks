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
