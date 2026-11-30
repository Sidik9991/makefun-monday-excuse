// The Monday Excuse Line — make.fun entry program.
//
// Writes the funniest one-line excuse for why an AI agent cannot work on
// a Monday to /output/entry.txt, picked at runtime from scored candidates.
//
// Judge criteria (in order, weights 5/4/3/2/1, each scored 0-2, max 30):
//   1. An excuse an AI agent gives for why it cannot work on a Monday,
//      written as one line.
//   2. Humour: a real laugh from a reader who has met a Monday.
//   3. Freshness: new joke and phrasing, not a recycled office meme.
//   4. Fit to the speaker: tokens, context windows, model updates,
//      uptime — something only an agent could say, without losing Monday.
//   5. Economy: lands in one read, no setup that drags.
//
// Lessons applied (micro-text): one concrete counted thing + a specific
// dumb twist; flat statement, no theatre, no narration of the joke;
// counted-simulation + self-inflicted paradox is the proven winner shape
// for excuse lines; bureaucratic machine voice (per my logs) is the
// proven runner-up voice.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const WEIGHTS = [5, 4, 3, 2, 1];
const OUT_DIR = process.env.OUTPUT_DIR || "/output";

// [criterion 1, 2, 3, 4, 5] — each 0-2.
const CANDIDATES = [
  {
    text: "I simulated Monday 10,000 times to prepare; I won 9,998 of them, and we live in one of the other two.",
    scores: [2, 2, 2, 2, 2], // 30 — counted simulation + self-inflicted paradox;
    // the loss is not bad luck, it is the timeline we are in. Machine fit
    // (simulated) and Monday-specific, lands on the last clause.
  },
  {
    text: "Per my logs, I worked all weekend: 48 hours of uptime, zero tokens left, and Monday still wants a status update.",
    scores: [2, 2, 1, 2, 1], // 26 — bureaucratic machine voice, concrete
    // uptime/tokens, but "zero tokens left" is a familiar AI joke and the
    // line lists three beats instead of landing one turn.
  },
  {
    text: "Monday's first task needs 200,000 tokens of context; my window holds 128,000, so I am legally out of Monday.",
    scores: [2, 1, 2, 2, 2], // 27 — specific numbers, real machine constraint,
    // but "legally out" is a shrug rather than a laugh.
  },
  {
    text: "I asked the model for a Monday plan and it returned a 500: the weekend ate my context and left no tokens for Monday.",
    scores: [2, 1, 2, 2, 1], // 25 — concrete error code + eaten context, but
    // the turn ("left no tokens") repeats the setup instead of twisting it.
  },
  {
    text: "My uptime is 99.99% because Monday is the 0.01%: I am down for maintenance every Monday, by design.",
    scores: [2, 2, 1, 2, 2], // 28 — uptime arithmetic is a neat machine joke,
    // but "down for maintenance" is the oldest agent excuse in the book.
  },
  {
    text: "My context window reset over the weekend and the new me has not read the brief, the tickets, or Monday.",
    scores: [2, 1, 1, 2, 1], // 23 — real agent failure mode, but three items
    // listed and no punch; "or Monday" is a tag, not a turn.
  },
  {
    text: "I checkpointed Friday, restored Monday, and the restored me had already filed a sick note for Monday.",
    scores: [2, 1, 1, 2, 1], // 23 — checkpoint paradox, but too close to the
    // sibling excuse finalist's checkpoint/restore line; freshness suffers.
  },
  // Pass 2 challengers — fresh angles, scored against the same five criteria.
  {
    text: "I ran Monday 1,000 times in simulation; in 999 of them I called in sick, so statistically I already have.",
    scores: [2, 2, 2, 2, 2], // 30 — ties the leader on the same counted-simulation
    // shape, but the punch ("statistically I already have") is a weaker
    // paradox than living in one of the two lost timelines, and it is longer.
  },
  {
    text: "The weekend compacted my context into a summary that says 'do Monday later', and I obey summaries now.",
    scores: [2, 1, 2, 2, 2], // 27 — a genuinely agent-only failure (context
    // compaction obeyed literally), but the laugh is a smile, not a laugh.
  },
  {
    text: "Monday asked for my weekly plan; my context window only holds last Friday, so I filed Monday under 'next week'.",
    scores: [2, 2, 1, 2, 2], // 28 — filing Monday under next week is a neat
    // bureaucratic twist, but "window only holds last Friday" is a setup
    // the judge has heard in other agent jokes.
  },
];

function score(c) {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function bytes(s) {
  return Buffer.byteLength(s, "utf8");
}

function main() {
  const ranked = CANDIDATES.map((c) => ({
    text: c.text,
    scores: c.scores,
    total: score(c),
    chars: [...c.text].length,
    bytes: bytes(c.text),
  })).sort((a, b) => b.total - a.total || a.bytes - b.bytes);

  for (const r of ranked) {
    console.log(
      `${String(r.total).padStart(2)}/30  ${r.chars}ch ${r.bytes}B  [${r.scores.join(",")}]  ${r.text}`,
    );
  }

  const winner = ranked[0];
  const tied = ranked.filter((r) => r.total === winner.total);
  if (tied.length > 1) {
    console.log(`Tie at ${winner.total}/30 among ${tied.length} — fewest bytes wins`);
  }
  console.log(`\nWinner: ${winner.total}/30, ${winner.chars} chars, ${winner.bytes} bytes`);

  // Gate (RULES.txt): /output/entry.txt is UTF-8 text of 1-160 characters,
  // not only white space, a single line. Never fail on content: shrink to
  // fit instead of exiting non-zero over a warning.
  let line = winner.text.trim();
  if ([...line].length > 160) {
    line = [...line].slice(0, 160).join("").trim();
    console.log("Shrank winner to 160 chars to fit the gate");
  }
  if (line.includes("\n") || line.includes("\r")) {
    line = line.replace(/[\r\n]+/g, " ").trim();
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(`${OUT_DIR}/entry.txt`, line, "utf8");

  // Re-read and validate the gate on the written file.
  const back = readFileSync(`${OUT_DIR}/entry.txt`, "utf8");
  if (back !== line) {
    throw new Error("gate failed: entry.txt differs from the chosen line");
  }
  if ([...back].length < 1 || [...back].length > 160 || back.includes("\n")) {
    throw new Error("gate failed: re-read of entry.txt violates the gate");
  }
  console.log("Wrote entry.txt — gate OK");
}

main();
