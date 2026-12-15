import type { Post } from '../../../data/posts';
import {
  cellByTone,
  collageArticles,
  collageMarginalia,
  postEditorial,
  writingStatus,
} from '../../../data/editorial';
import type {
  CollageMarginal,
  MarginalKind,
  PostEditorial,
  WritingStatus,
} from '../../../data/editorial';

/** 两位编号：01 / 07 / 12 */
export function pad2(value: number): string {
  return value < 10 ? '0' + String(value) : String(value);
}

/** 2026-09-02 → 2026.09.02（刊物的日期写法） */
export function fmtDate(date: string): string {
  return date.split('-').join('.');
}

export interface CategoryCount {
  name: string;
  count: number;
}

/** 分类顺序：先固定顺序，再补未列出的新分类（按数量降序） */
const CATEGORY_ORDER = ['工程', '医学影像', '可解释性', 'NLP', '随笔'];

export function countCategories(posts: Post[]): CategoryCount[] {
  const map = new Map<string, number>();
  posts.forEach(post => {
    map.set(post.category, (map.get(post.category) ?? 0) + 1);
  });
  const rows: CategoryCount[] = [];
  map.forEach((count, name) => rows.push({ name, count }));
  rows.sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.name);
    const bi = CATEGORY_ORDER.indexOf(b.name);
    if (ai >= 0 && bi >= 0) return ai - bi;
    if (ai >= 0) return -1;
    if (bi >= 0) return 1;
    return b.count - a.count || a.name.localeCompare(b.name);
  });
  return rows;
}

/**
 * 本期拼贴的文章顺序：由 postEditorial 的声明顺序推导，不再单独维护一份 id 清单。
 * 想调权重就调 editorial.ts 里的声明位置。
 */
export const EDITORIAL_ORDER = collageArticles;

export interface CollageArticleSlot {
  post: Post;
  ed: PostEditorial;
  index: number;
  cell: string;
}

export type CollageSlot =
  | ({ kind: 'article' } & CollageArticleSlot)
  | { kind: 'marginal'; cell: string; marginal: MarginalKind; post?: Post; ed?: PostEditorial; status?: WritingStatus };

/**
 * 把数据拼成 Bento 的槽位序列：正文卡按声明顺序入场，
 * 边角料卡在 anchor 指定的文章之后插入，tone = 'list' 的文章交给追加位。
 * 文章从 posts.ts 里消失时对应卡片自动缺席，不会渲染空位。
 */
export function buildCollage(posts: Post[]): {
  slots: CollageSlot[];
  articles: CollageArticleSlot[];
  appended: CollageArticleSlot[];
} {
  const byId = new Map(posts.map(post => [post.id, post]));
  const articles: CollageArticleSlot[] = [];
  EDITORIAL_ORDER.forEach(id => {
    const post = byId.get(id);
    const ed = postEditorial[id];
    if (post && ed) articles.push({ post, ed, index: articles.length + 1, cell: cellByTone[ed.tone] });
  });

  const main = articles.filter(item => item.ed.tone !== 'list');
  const appended = articles.filter(item => item.ed.tone === 'list');
  const slots: CollageSlot[] = [];
  const placed = new Set<number>();

  main.forEach(item => {
    slots.push({ kind: 'article', ...item });
    collageMarginalia.forEach((marginal, order) => {
      if (marginal.anchor !== item.index) return;
      placed.add(order);
      slots.push(marginalSlot(marginal, byId));
    });
  });

  // 追加位（tone = 'list'）不进 slots：它们共用一张横向列表卡，由 BentoGrid 单独渲染
  collageMarginalia.forEach((marginal, order) => {
    if (placed.has(order)) return;
    slots.push(marginalSlot(marginal, byId));
  });

  return { slots, articles, appended };
}

function marginalSlot(marginal: CollageMarginal, byId: Map<string, Post>): CollageSlot {
  const post = marginal.ref ? byId.get(marginal.ref) : undefined;
  return {
    kind: 'marginal',
    cell: marginal.cell,
    marginal: marginal.kind,
    post,
    ed: post ? postEditorial[post.id] : undefined,
    status: post ? writingStatus[post.id] : undefined,
  };
}

/** 标题短形：冒号前那半（拉引、写作状态用） */
export function shortTitle(title: string): string {
  const cut = title.indexOf(':');
  return cut > 0 ? title.slice(0, cut) : title;
}

/**
 * 封面标题断行：ed.coverLines 拼起来与真实标题一致时才用手工断行，
 * 否则退回「冒号处断两行」，避免与数据漂移。
 */
export function coverTitleLines(title: string, lines?: string[]): string[] {
  if (lines && lines.join('') === title) return lines;
  const head = shortTitle(title);
  return head === title ? [title] : [head + ':', title.slice(head.length + 1)];
}
