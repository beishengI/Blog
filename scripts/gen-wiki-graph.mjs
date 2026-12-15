/**
 * 知识图谱数据生成器（scripts/gen-wiki-graph.mjs）
 *
 * 节点来自 src/content/wiki/index.ts 的 wikiDocs（登记即生效），
 * 边来自各篇正文里的相对 .md 链接（与站内互链改写规则同源）。
 * 产物 src/content/wiki/graph.json 在构建期落盘，运行时零解析。
 *
 * 用法：npm run gen:graph（已串进 build / build:pages）
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WIKI_DIR = path.join(ROOT, 'src/content/wiki');
const OUT = path.join(WIKI_DIR, 'graph.json');

const indexSrc = readFileSync(path.join(WIKI_DIR, 'index.ts'), 'utf8');

const layerBlock = indexSrc.match(/export const WIKI_LAYERS[^=]*=\s*\[([\s\S]*?)\];/);
if (!layerBlock) throw new Error('未找到 WIKI_LAYERS');
const layers = [...layerBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

const docs = [
  ...indexSrc.matchAll(
    /\{\s*slug:\s*'([^']+)',\s*title:\s*'([^']+)',\s*layer:\s*'([^']+)',\s*description:\s*'([^']+)'\s*\}/g
  ),
].map((m) => ({ slug: m[1], title: m[2], layer: m[3], description: m[4] }));

if (!docs.length) throw new Error('未解析到 wikiDocs');

const slugs = new Set(docs.map((d) => d.slug));
const missingFile = docs.filter((d) => !existsSync(path.join(WIKI_DIR, `${d.slug}.md`)));
if (missingFile.length) {
  throw new Error(`以下文档已登记但缺少 .md 文件：${missingFile.map((d) => d.slug).join('、')}`);
}

const unknownLayer = docs.filter((d) => !layers.includes(d.layer));
if (unknownLayer.length) {
  throw new Error(`以下文档的 layer 不在 WIKI_LAYERS 中：${unknownLayer.map((d) => d.slug).join('、')}`);
}

/** 解析正文互链：只保留指向已登记文档的相对 .md 链接，去重后作为有向边。 */
const edgeMap = new Map();
for (const doc of docs) {
  const md = readFileSync(path.join(WIKI_DIR, `${doc.slug}.md`), 'utf8');
  const re = /\[([^\]]+)\]\(([^)]+?\.md)(#[^)]*)?\)/g;
  let m;
  while ((m = re.exec(md))) {
    const base = m[2].split('/').pop().replace(/\.md$/, '');
    if (slugs.has(base) && base !== doc.slug) {
      const key = `${doc.slug}->${base}`;
      if (!edgeMap.has(key)) edgeMap.set(key, [doc.slug, base]);
    }
  }
}
const edges = [...edgeMap.values()];

const degree = Object.fromEntries(docs.map((d) => [d.slug, { in: 0, out: 0 }]));
for (const [a, b] of edges) {
  degree[a].out += 1;
  degree[b].in += 1;
}

const nodes = docs.map((d) => ({
  slug: d.slug,
  title: d.title,
  layer: d.layer,
  description: d.description,
  in: degree[d.slug].in,
  out: degree[d.slug].out,
  layerIdx: layers.indexOf(d.layer),
}));

writeFileSync(OUT, `${JSON.stringify({ layers, nodes, edges }, null, 2)}\n`, 'utf8');

const isolated = nodes.filter((n) => n.in + n.out === 0).map((n) => n.slug);
console.log(
  `[gen:graph] ${nodes.length} 篇 / ${layers.length} 层 / ${edges.length} 条互链 → ${path.relative(ROOT, OUT)}` +
    (isolated.length ? `（孤岛：${isolated.join('、')}）` : '（无孤岛）')
);
