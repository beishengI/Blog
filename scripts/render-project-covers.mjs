// Render the 6 HTML cover plates in docs/design/project-covers → WebP in public/showcase/projects.
// Usage: node scripts/render-project-covers.mjs [name-filter...]
import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'docs/design/project-covers');
const pngDir = path.join(root, '.verify/cover-renders');
const outDir = path.join(root, 'public/showcase/projects');
const only = process.argv.slice(2);
const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.html') && (!only.length || only.some(n => f.includes(n))));
if (!files.length) { console.error('[covers] no html matched'); process.exit(1); }
fs.mkdirSync(pngDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
for (const file of files) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
  await page.goto(pathToFileURL(path.join(srcDir, file)).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const png = path.join(pngDir, file.replace(/\.html$/, '.png'));
  await page.screenshot({ path: png, animations: 'disabled' });
  console.log('[covers] rendered', path.relative(root, png));
  await page.close();
}
await browser.close();

const stems = files.map(f => f.replace(/\.html$/, ''));
const code = [
  'from PIL import Image',
  'import os',
  `stems = ${JSON.stringify(stems)}`,
  "for n in stems: im = Image.open(os.path.join(r'.verify/cover-renders', n + '.png')).convert('RGB').resize((1600, 900), Image.LANCZOS); out = os.path.join(r'public/showcase/projects', n + '.webp'); im.save(out, 'WEBP', quality=82, method=6); print('[covers] webp', n, os.path.getsize(out))"
].join('\n');
const result = spawnSync(process.env.PYTHON || 'python', ['-c', code], { cwd: root, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);
