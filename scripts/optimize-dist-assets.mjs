import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

sharp.cache(false);
sharp.concurrency(1);

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MIN_BYTES = 150 * 1024;
const MAX_CONCURRENCY = Math.max(1, Math.min(4, os.cpus().length || 2));

function collectPngs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) collectPngs(full, out);
    else if (ent.name.toLowerCase().endsWith('.png')) {
      const st = fs.statSync(full);
      if (st.size >= MIN_BYTES) out.push({ file: full, before: st.size });
    }
  }
  return out;
}

async function optimizeOne(item) {
  const input = await fs.promises.readFile(item.file);
  const meta = await sharp(input).metadata();
  if (!meta.width || !meta.height) return { before: item.before, after: item.before, changed: false };
  // Use fast lossless deflate with adaptive filtering for 100% pixel-identical output & zero alpha drift.
  const out = await sharp(input)
    .png({ compressionLevel: 9, effort: 3, adaptiveFiltering: true })
    .toBuffer();
  if (out.length < item.before * 0.97) {
    await fs.promises.writeFile(item.file, out);
    return { before: item.before, after: out.length, changed: true };
  }
  return { before: item.before, after: item.before, changed: false };
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.log('[optimize-dist] dist/ not found, skipping.');
    return;
  }
  const started = Date.now();
  const targets = collectPngs(DIST_DIR);
  if (targets.length === 0) {
    console.log('[optimize-dist] No PNG >= 150KB found.');
    return;
  }
  let idx = 0;
  let beforeTotal = 0;
  let afterTotal = 0;
  let changedCount = 0;
  async function worker() {
    while (idx < targets.length) {
      const item = targets[idx++];
      try {
        const res = await optimizeOne(item);
        beforeTotal += res.before;
        afterTotal += res.after;
        if (res.changed) changedCount++;
      } catch (err) {
        beforeTotal += item.before;
        afterTotal += item.before;
        console.warn('[optimize-dist] skipped:', path.relative(DIST_DIR, item.file), err?.message ?? err);
      }
    }
  }
  await Promise.all(Array.from({ length: MAX_CONCURRENCY }, () => worker()));
  const savedMB = (beforeTotal - afterTotal) / 1048576;
  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  console.log(
    `[optimize-dist] Optimized ${changedCount}/${targets.length} PNGs: ${(beforeTotal / 1048576).toFixed(1)} MB -> ${(afterTotal / 1048576).toFixed(1)} MB (saved ${savedMB.toFixed(1)} MB in ${elapsed}s)`,
  );
}

main().catch((err) => {
  console.error('[optimize-dist] failed:', err);
  process.exit(1);
});
