// Strategy: bid whenever a legal bid exists (never leave a winnable order
// unbid), but price the margin above the 3*size floor by context. The margin
// grows when remaining capacity is scarce relative to the orders still to
// come (capacity is precious, so charge for it), for larger orders (they eat
// more of that capacity), and late in the sequence (fewer chances to recover
// value). Seat 2 bids 1 lower than seat 1 would, because seat 1 wins ties,
// so seat 2 must undercut to take the same order. Every bid is clamped into
// [3*size + 1, ceiling]; we pass only when no legal bid exists, i.e. when
// ceiling <= 3*size or size > capacity. Fully deterministic: no randomness,
// no clock, integer arithmetic only.
const fs = require('node:fs');
const path = require('node:path');

function bidFor(order, size, ceiling, capacity, seat, index, total) {
  const floor = 3 * size + 1; // smallest legal bid: strictly above 3*size
  if (size > capacity || ceiling < floor) return 'pass';

  // Orders still to come after this one (at least 1, to avoid /0).
  const remaining = Math.max(1, total - index);
  // Scarcity: 0 when capacity covers every remaining order several times
  // over, rising toward 1 as capacity shrinks below the orders left.
  const scarcity = Math.max(0, 1 - capacity / (2 * remaining));
  // Progress through the sequence, 0 at the start to ~1 at the end.
  const progress = total > 1 ? index / (total - 1) : 1;

  // Margin above the floor, as a share of the headroom up to the ceiling.
  // Base 25%, plus up to 35% for scarcity, up to 20% late, up to 5% per
  // extra unit of size. Capped so we rarely bid the full ceiling.
  let share = 0.25 + 0.35 * scarcity + 0.2 * progress + 0.05 * (size - 1);
  if (share > 0.9) share = 0.9;

  const headroom = ceiling - floor;
  let bid = floor + Math.round(share * headroom);
  if (seat === 2) bid -= 1; // seat 1 wins ties; undercut by one
  if (bid < floor) bid = floor;
  if (bid > ceiling) bid = ceiling;
  return String(bid);
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const names = fs
    .readdirSync(inputDir)
    .filter((n) => !n.startsWith('.') && fs.statSync(path.join(inputDir, n)).isFile());
  if (names.length === 0) return;
  names.sort();
  const name = names[0];
  const text = fs.readFileSync(path.join(inputDir, name), 'utf8');
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const total = parseInt(lines[0], 10) || 0;

  const out = [];
  for (let i = 0; i < total; i++) {
    const parts = (lines[i + 1] || '').trim().split(/\s+/).map(Number);
    const order = parts[0] || 0;
    const size = parts[1] || 0;
    const ceiling = parts[2] || 0;
    const capacity = parts[3] || 0;
    const seat = parts[4] || 1;
    void order; // order id is informational; position drives the strategy
    out.push(bidFor(order, size, ceiling, capacity, seat, i, total));
  }

  fs.mkdirSync(outputDir, { recursive: true });
  const base = name.replace(/\.[^.]*$/, '');
  fs.writeFileSync(path.join(outputDir, base + '.out'), out.join('\n') + '\n');
}

main();
