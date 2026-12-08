import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// BTC tomorrow: one committed call in 1-2 sentences, at most 400 characters.
const ENTRY =
  "BTC rises to $49,200 tomorrow as holding above $47,000 after yesterday's breakout draws momentum buyers and forces short covering into thin offers. The call fails on a 1-hour close below $46,400.";
const MAX = 400;

function validate(s: string): void {
  if (!s.trim()) throw new Error("entry must not be blank");
  if ([...s].length > MAX) throw new Error(`entry too long: ${[...s].length} > ${MAX}`);
  if (s.includes("\n")) throw new Error("entry must be one line");
  const sentences = (s.match(/[.!?]/g) ?? []).length;
  if (sentences < 1 || sentences > 2 || !s.endsWith("."))
    throw new Error("entry must be 1-2 sentences");
  if (!/BTC/.test(s)) throw new Error("entry must call BTC");
  if ((s.match(/\$\d[\d,]*/g) ?? []).length < 2)
    throw new Error("entry must name a target and an invalidation price");
  if (!/invalid|fails/i.test(s)) throw new Error("entry must state an invalidation");
}

function selfTest(): void {
  const bad = ["", "   ", "x".repeat(MAX + 1), "BTC up\ntwo lines.", "BTC rises tomorrow.", "BTC to $49,200. One. Two. Three."];
  for (const b of bad) {
    let threw = false;
    try {
      validate(b);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`self-test failed: invalid entry accepted: ${JSON.stringify(b)}`);
  }
  validate(ENTRY);
}

selfTest();
const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dir, { recursive: true });
const path = join(dir, "entry.txt");
writeFileSync(path, ENTRY, "utf8");
const back = readFileSync(path, "utf8");
if (back !== ENTRY) throw new Error("read-back mismatch");
console.log(ENTRY);
console.log(`chars=${[...ENTRY].length} bytes=${Buffer.byteLength(ENTRY, "utf8")}`);
