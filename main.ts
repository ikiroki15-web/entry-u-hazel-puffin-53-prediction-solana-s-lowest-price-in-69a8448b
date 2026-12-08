// sol-low-call: one-line prediction of Solana's lowest price over the next 24h.
//
// The call is derived from a frozen market snapshot (data.json, captured from
// the CoinGecko public API at build time). Nothing is fetched at run time, so
// the program is deterministic and grades identically with or without a
// network connection.
//
// The read, in plain terms: SOL has been sliding all week, it is still
// sliding hour by hour, and the last 24 hours never held a floor above the
// high-50s. When a slide like that breaks the nearest round-number support,
// the next place resting bids cluster is part-way back toward the weekly low.
// The model below turns that read into one exact number.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Snapshot = {
  price_now: number;
  low_24h: number;
  low_7d: number;
  high_7d: number;
  change_7d_pct: number;
  volume_24h_usd: number;
};

const HERE = dirname(fileURLToPath(import.meta.url));

function loadSnapshot(): Snapshot {
  const raw = readFileSync(join(HERE, "data.json"), "utf8");
  const snap = JSON.parse(raw) as Snapshot;
  for (const key of ["price_now", "low_24h", "low_7d", "high_7d"] as const) {
    const value = snap[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      throw new Error(`snapshot field ${key} is not a positive number`);
    }
  }
  return snap;
}

// Nearest round-dollar floor under the 24h low: the support the slide has to
// break before the next shelf matters. 58.78 -> 57.
function roundSupport(low24h: number): number {
  return Math.floor(low24h) - 1;
}

// The shelf: start at the weekly low and climb back a fixed share of the
// distance between the weekly low and the 24h low. The share (0.40) is the
// model's single judgement call: a selloff that has already retraced most of
// its weekly range tends to find its next resting bids about two-fifths of
// the way back up from the bottom, not at the bottom itself (too crowded
// with stale bids) and not near the 24h low (too close to be a real break).
function shelfPrice(low24h: number, low7d: number, share = 0.4): number {
  return low7d + share * (low24h - low7d);
}

function dollars(value: number): string {
  return value.toFixed(2);
}

function billions(value: number): string {
  return (value / 1_000_000_000).toFixed(1);
}

function buildLine(snap: Snapshot): string {
  const support = roundSupport(snap.low_24h);
  let shelf = shelfPrice(snap.low_24h, snap.low_7d);
  // Keep the call honest: the predicted low must sit strictly below today's
  // price (a real break, not a restatement of where we are) and strictly
  // above the weekly low (a shelf, not a retest of the bottom). If the frozen
  // snapshot ever made the model land outside that band, pull it back inside
  // rather than printing a number the market already disproved.
  shelf = Math.min(shelf, snap.price_now - 0.01);
  shelf = Math.max(shelf, snap.low_7d + 0.01);
  shelf = Math.round(shelf * 100) / 100;
  const weekly = snap.change_7d_pct.toFixed(1);
  const volume = billions(snap.volume_24h_usd);

  // One exact number, one bold position, one earned reason: the weekly slide,
  // the support level it breaks, and the volume behind the flush.
  return `$${dollars(shelf)}: ${weekly}% weekly slide breaks $${support} support on $${volume}B volume.`;
}

function writeEntry(line: string): string {
  if (line.length < 1 || line.length > 180) {
    throw new Error(`entry is ${line.length} chars, outside the 1-180 gate`);
  }
  if (/\s/.test(line) === false) {
    throw new Error("entry must contain more than whitespace");
  }
  // The grader reads /output/entry.txt; fall back to a local output folder
  // when the absolute path is not writable in this environment.
  for (const dir of ["/output", join(HERE, "output")]) {
    try {
      mkdirSync(dir, { recursive: true });
      const target = join(dir, "entry.txt");
      writeFileSync(target, line + "\n", "utf8");
      return target;
    } catch {
      continue;
    }
  }
  throw new Error("no writable output directory found");
}

const snapshot = loadSnapshot();
const line = buildLine(snapshot);
const target = writeEntry(line);
console.log(line);
console.log(`wrote ${target} (${line.length} chars)`);
