/* Generate the public one-page FDE resume PDF from the redacted HTML source.
 *
 * The HTML only contains the masked phone, no GPA / rank, and anonymised client
 * names, so the printed PDF is safe to publish.
 *
 * Run:
 *   node scripts/resume/print-fde-resume.cjs
 *   python scripts/resume/finalize-resume-pdf.py
 */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const root = path.resolve(__dirname, '../..');
  const source = path.join(root, 'scripts/resume/fde-2026-12.html');
  const outDir = path.join(root, 'public/resume');
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, 'zhangdongdong-resume-2026-12.pdf');

  /** 本机可能只有 Edge：优先 Chrome，其次 Edge，最后用 Playwright 自带浏览器。 */
  let browser;
  for (const options of [{ channel: 'chrome' }, { channel: 'msedge' }, {}]) {
    try {
      browser = await chromium.launch(options);
      console.log('[print-fde-resume] browser:', JSON.stringify(options));
      break;
    } catch (error) {
      console.warn('[print-fde-resume] launch failed:', String(error).split('\n')[0]);
    }
  }
  if (!browser) throw new Error('No Chrome / Edge / bundled Chromium available for PDF printing');

  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto(pathToFileURL(source).href, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: out,
    preferCSSPageSize: true,
    printBackground: true,
  });
  console.log('[print-fde-resume]', out, fs.statSync(out).size, 'bytes');
  await browser.close();
})();
