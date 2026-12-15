import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../../../data/posts';
import type { TileTone } from '../../../data/editorial';
import { projectWorks } from '../../../data/works';
import { wikiDocs } from '../../../content/wiki';
import { buildCollage } from './helpers';
import type { CollageSlot } from './helpers';
import { DrawerTile, ListTile, QuoteTile, StatusTile, tileByTone } from './tiles';

type ArticleSlot = Extract<CollageSlot, { kind: 'article' }>;
type MarginalSlot = Extract<CollageSlot, { kind: 'marginal' }>;

function ArticleCard({ slot }: { slot: ArticleSlot }) {
  if (slot.ed.tone === 'list') return null;
  const Tile = tileByTone[slot.ed.tone as Exclude<TileTone, 'list'>];
  return <Tile post={slot.post} ed={slot.ed} index={slot.index} cell={slot.cell} />;
}

function MarginalCard({ slot }: { slot: MarginalSlot }) {
  if (slot.marginal === 'status') {
    return slot.status ? <StatusTile status={slot.status} post={slot.post} cell={slot.cell} /> : null;
  }
  if (slot.marginal === 'quote') {
    return slot.post && slot.ed ? <QuoteTile post={slot.post} ed={slot.ed} cell={slot.cell} /> : null;
  }
  return <DrawerTile cell={slot.cell} />;
}

/**
 * 非对称 Bento 拼贴：12 列 × 行单元 88 / gap 20（≤1024 六列，≤768 单列）。
 * 尺寸 = 故事重量：A 封面长文 7 列，碎片只配票根 / 索引卡。
 * 边角料（写作状态、知识库抽屉、拉引）嵌在 Bento 里，不在下面另起一列。
 *
 * 槽位、篇数、编号全部来自 editorial.ts 的数据，这里不写死文章 id：
 * 新增一篇 = posts.ts 加一条 + editorial.ts 加一条 tone/eyebrow（见 RULES.md）。
 */
export default function BentoGrid({ posts }: { posts: Post[] }) {
  const { slots, articles, appended } = useMemo(() => buildCollage(posts), [posts]);
  const marginals = slots.filter(slot => slot.kind === 'marginal');

  return (
    <section className="jp-bento" aria-label="拼贴目录">
      <div className="jp-divider">
        <svg className="jp-divider__line" viewBox="0 0 1300 56" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-6 33 C 96 19, 178 43, 268 31 S 468 16, 608 33 S 858 44, 1012 26 S 1198 15, 1294 34" />
          <path d="M1258 15 L 1297 34 L 1252 47" />
        </svg>
        <span className="jp-divider__note ed-hand">从这里开始，不按顺序读也行 ↗</span>
      </div>

      <div className="jp-bento__head">
        <span className="ed-label">03 / THE ISSUE</span>
        <h2 className="jp-bento__title">拼贴目录</h2>
        <span className="ed-label">COLLAGE INDEX</span>
        <span className="jp-bento__count jp-mono">
          {articles.length} ARTICLES / {marginals.length} MARGINALIA
        </span>
      </div>
      <p className="jp-bento__note ed-hand">尺寸 = 故事权重，不是发布日期。长文占 7 列，碎片只配一张票根。</p>

      <div className="jp-bento__grid">
        {slots.map(slot =>
          slot.kind === 'article' ? (
            <ArticleCard key={slot.post.id} slot={slot} />
          ) : (
            <MarginalCard key={slot.cell} slot={slot} />
          )
        )}
        {appended.length > 0 ? <ListTile items={appended} /> : null}
      </div>

      <nav className="jp-appendix" aria-label="别册索引">
        <span className="jp-appendix__title">别册 / APPENDIX</span>
        <span className="jp-appendix__sep" aria-hidden="true">｜</span>
        <Link to="/work" className="jp-appendix__link">项目 {projectWorks.length} 项</Link>
        <span className="jp-appendix__sep" aria-hidden="true">/</span>
        <Link to="/wiki" className="jp-appendix__link">知识库 {wikiDocs.length} 篇</Link>
        <span className="jp-appendix__sep" aria-hidden="true">/</span>
        <Link to="/archive" className="jp-appendix__link">归档</Link>
        <span className="jp-appendix__sep" aria-hidden="true">/</span>
        <Link to="/tags" className="jp-appendix__link">标签</Link>
        <span className="jp-appendix__sep" aria-hidden="true">/</span>
        <a href={import.meta.env.BASE_URL + 'rss.xml'} className="jp-appendix__link" target="_blank" rel="noreferrer">RSS ↗</a>
        <span className="jp-appendix__end jp-mono">READING REPORT / VOL.07</span>
      </nav>
    </section>
  );
}
