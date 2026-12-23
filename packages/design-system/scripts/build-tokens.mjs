/*
 * Writes every vision as Design Tokens Community Group JSON (format 2025.10),
 * one file per vision and mode, to dist/tokens/. The files share token names,
 * so Figma, Tokens Studio, Style Dictionary or Terrazzo can switch vision or
 * mode by swapping the file. Run as part of `pnpm build`, after tsup.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { visionThemes, visionToDTCG, DTCG_FORMAT_VERSION } from '../dist/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../dist/tokens');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const files = [];
for (const vision of visionThemes) {
  for (const mode of ['light', 'dark']) {
    const name = `${vision.id}.${mode}.tokens.json`;
    fs.writeFileSync(path.join(outDir, name), `${JSON.stringify(visionToDTCG(vision, mode), null, 2)}\n`);
    files.push({ vision: vision.id, name: vision.name, mode, file: name });
  }
}

fs.writeFileSync(
  path.join(outDir, 'index.json'),
  `${JSON.stringify({ format: `DTCG ${DTCG_FORMAT_VERSION}`, files }, null, 2)}\n`,
);

console.log(`DTCG tokens built: ${files.length} files in dist/tokens/`);
