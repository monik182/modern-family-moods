import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { MOOD_IDS } from "../src/data/moods";

// read .env directly so shell variables cannot override it
const env = parseEnv(readFileSync(".env", "utf8"));
const MODEL = env.TAG_MODEL ?? "claude-sonnet-5-5";
const BATCH = 10;
const OUT = "data/episodes.json";

const scores = z.object(Object.fromEntries(MOOD_IDS.map((m) => [m, z.number().min(0).max(1)])) as Record<string, z.ZodNumber>);
const tagSchema = z.array(z.object({ id: z.number(), match: scores, lift: scores, reason: z.string() }));

const raw = JSON.parse(readFileSync("data/episodes.raw.json", "utf8"));
const done: Record<number, any> = existsSync(OUT) ? Object.fromEntries(JSON.parse(readFileSync(OUT, "utf8")).map((e: any) => [e.id, e])) : {};
const todo = raw.episodes.filter((e: any) => !done[e.id] && e.overview);
const apiKey = env.ANTHROPIC_API_KEY?.trim();
if (!apiKey) throw new Error("ANTHROPIC_API_KEY missing in .env");
console.log(`using key ${apiKey.slice(0, 11)}... (length ${apiKey.length})`);
const client = new Anthropic({ apiKey, authToken: null, baseURL: "https://api.anthropic.com" });

const prompt = (batch: any[]) => `Classify Modern Family episodes by mood. Moods: ${MOOD_IDS.join(", ")}.
For each episode give two score objects (0 to 1, every mood present):
- match: how well the episode fits someone who wants to STAY in that mood (sad -> emotional/tender episodes).
- lift: how well it IMPROVES someone currently in that mood (sad -> warm, funny, optimistic episodes).
Also "reason": one short sentence in English explaining why it is a good pick.
Return ONLY a JSON array: [{"id":number,"match":{...},"lift":{...},"reason":"..."}].
Episodes:
${batch.map((e) => `id=${e.id} S${e.season}E${e.episode} "${e.title}": ${e.overview}`).join("\n")}`;

for (let i = 0; i < todo.length; i += BATCH) {
  const batch = todo.slice(i, i + BATCH);
  const res = await client.messages.create({ model: MODEL, max_tokens: 8000, messages: [{ role: "user", content: prompt(batch) }] });
  const text = res.content.map((c) => (c.type === "text" ? c.text : "")).join("");
  const tags = tagSchema.parse(JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1)));
  for (const t of tags) {
    const ep = batch.find((e: any) => e.id === t.id);
    if (ep) done[ep.id] = { ...ep, match: t.match, lift: t.lift, reason: t.reason };
  }
  writeFileSync(OUT, JSON.stringify(Object.values(done), null, 1));
  console.log(`tagged ${Math.min(i + BATCH, todo.length)}/${todo.length}`);
}
if (!existsSync(OUT)) writeFileSync(OUT, "[]");
