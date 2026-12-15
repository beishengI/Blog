import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WIKI_LAYERS, wikiDocs } from '../content/wiki/index';
import { writingPaths } from '../data/showcase';
import { wikiGraph } from '../content/wiki/graph';
import { PageHead, SliceMark } from '../components/report/primitives';
import KnowledgeGraph from '../components/wiki/KnowledgeGraph';
import { useSEO } from '../hooks/useSEO';

const ROUTE_TONE = ['a', 'b', 'c'] as const;
const titleOf = (slug: string) => wikiDocs.find((d) => d.slug === slug)?.title ?? slug;
const NODE_BY_SLUG = new Map(wikiGraph.nodes.map(node => [node.slug, node]));
const MAX_DEGREE = Math.max(1, ...wikiGraph.nodes.map(node => node.in + node.out));

export default function Wiki() {
  useSEO({
    title: '知识库',
    description: `${wikiDocs.length} 篇 LLM Agent 知识文档，五层结构：理论、选型与工具、流程方法论、规范与能力封装、FDE 作战；按正文互链生成知识图谱。`,
    keywords: ['Agent', 'RAG', 'LLM', '知识库', '知识图谱', '上下文工程', '评测'],
  });

  /* 图谱的图层筛选与路线高亮由本页持有，供「阅读路径卡」与「分层目录」反向点亮图谱 */
  const [graphLayer, setGraphLayer] = useState<number | null>(null);
  const [graphPath, setGraphPath] = useState<number | null>(null);

  const jumpToGraph = () => {
    document.getElementById('kgraph')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      <PageHead
        eyebrow="LITERATURE / 知识库"
        title={<>
          {wikiDocs.length} 篇 Agent 知识，
          <br className="title-break" />
          一张图谱
        </>}
        lead="不是链接收藏夹：每篇文档单一真相来源，概念之间用相对链接互链——正文里的互链，就是这张图谱的边。索引即导航。"
        aside={
          <div style={{ textAlign: 'right' }}>
            <div className="report-eyebrow" style={{ color: 'var(--muted)' }}>DOCUMENTS</div>
            <div className="serif" style={{ fontSize: 42, lineHeight: 1 }}>{wikiDocs.length}</div>
            <div className="mono-label">篇 / {WIKI_LAYERS.length} 层</div>
          </div>
        }
      />

      <KnowledgeGraph
        activeLayer={graphLayer}
        onLayerChange={setGraphLayer}
        activePath={graphPath}
        onPathChange={setGraphPath}
      />

      <div className="page-body">
        <section className="kpaths" aria-labelledby="kpaths-title">
          <div className="kpaths__head">
            <span className="mono-label">阅读路径 / 从这里开始</span>
            <h2 id="kpaths-title">三条路径，点亮图谱</h2>
            <span className="rule" aria-hidden="true" />
            <span className="mono-label">点击卡片 → 图谱高亮路线</span>
          </div>
          <div className="kpaths__grid">
            {writingPaths.map((path, pi) => (
              <button
                type="button"
                key={path.title}
                className={`kpath kpath--${ROUTE_TONE[pi % ROUTE_TONE.length]}`}
                aria-pressed={graphPath === pi}
                onClick={() => {
                  setGraphPath(graphPath === pi ? null : pi);
                  jumpToGraph();
                }}
              >
                <span className="kpath__no">
                  <i />
                  ROUTE {String(pi + 1).padStart(2, '0')} · {path.en}
                </span>
                <span className="kpath__title">{path.title}</span>
                <span className="kpath__desc">{path.description}</span>
                <span className="kpath__steps">
                  {path.slugs.map((s, i) => (
                    <span key={s.slug}>
                      {i + 1} {titleOf(s.slug)}
                    </span>
                  ))}
                </span>
                <span className="kpath__cta">在图谱中点亮 →</span>
              </button>
            ))}
          </div>
        </section>

        <section className="wiki-index" aria-label="分层索引">
          <div className="kpaths__head" style={{ marginBottom: 22 }}>
            <span className="mono-label">索引 / INDEX</span>
            <h2>五层目录</h2>
            <span className="rule" aria-hidden="true" />
            <span className="mono-label">图谱的文本版 · {wikiDocs.length} 条</span>
          </div>

          {WIKI_LAYERS.map((layer) => {
            const docs = wikiDocs.filter((doc) => doc.layer === layer);
            if (!docs.length) return null;
            const li = WIKI_LAYERS.indexOf(layer);
            return (
              <section className="wiki-layer" key={layer} aria-labelledby={`layer-${layer}`}>
                <div className="wiki-layer__head">
                  <SliceMark label={String(li + 1).padStart(2, '0')} size="sm" ghost />
                  <h2 className="wiki-layer__title" id={`layer-${layer}`}>{layer}</h2>
                  <span className="wiki-layer__count">{docs.length} 篇</span>
                  <span className="section-mark__rule" aria-hidden="true" />
                  <button
                    type="button"
                    className="wiki-layer__jump"
                    aria-pressed={graphLayer === li}
                    onClick={() => {
                      setGraphLayer(graphLayer === li ? null : li);
                      jumpToGraph();
                    }}
                  >
                    在图谱中查看 →
                  </button>
                </div>
                <div>
                  {docs.map((doc, index) => (
                    <Link to={`/wiki/${doc.slug}`} className="wiki-row" key={doc.slug}>
                      <span className="wiki-row__no">{String(index + 1).padStart(2, '0')}</span>
                      <div className="wiki-row__main">
                        <h3 className="wiki-row__title">{doc.title}</h3>
                        <p className="wiki-row__desc">{doc.description}</p>
                      </div>
                      {(() => {
                        const node = NODE_BY_SLUG.get(doc.slug);
                        if (!node) return null;
                        const degree = node.in + node.out;
                        return (
                          <span className="wiki-row__links" aria-label={`入链 ${node.in}，出链 ${node.out}`}>
                            <span className="wiki-row__degree">
                              <i><b>{node.in}</b> 入链</i>
                              <i><b>{node.out}</b> 出链</i>
                            </span>
                            <span className="wiki-row__meter" aria-hidden="true">
                              <i style={{ width: `${Math.max(8, (degree / MAX_DEGREE) * 100)}%` }} />
                            </span>
                          </span>
                        );
                      })()}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </section>

        <div className="page-foot">
          <p className="mono-label">{wikiDocs.length} 篇原文位于 `src/content/wiki/`，与 GitHub 同源；站内互链自动改写。</p>
          <Link to="/posts" className="btn btn--ghost">去看文章 →</Link>
        </div>
      </div>
    </div>
  );
}
