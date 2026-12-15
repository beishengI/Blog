import type { Post } from './posts';

/**
 * 编辑层数据（v2 设计落地）
 * - 文章聚合页 /posts：每篇文章的「故事权重 / 形态 / 证据图 / 手写批注」
 * - 文章内页：真实章节锚点、页边批注、写作状态
 *
 * 说明：写作状态、在听、未寄出的稿属于「编辑样例」；正式长期维护时按真实记录更新。
 * 指标一律来自文章正文，不在此处新增数字。
 */

/**
 * 卡片形态：决定用哪个 tile 组件与哪个 CSS 槽位（cellByTone）。
 * 'list' 是追加位，可以放任意篇数，不必新增槽位。
 */
export type TileTone = 'cover' | 'spine' | 'image' | 'small' | 'index' | 'ticket' | 'note' | 'list';

/** 边角料卡：夹在拼贴里的非文章卡，不占文章编号 */
export type MarginalKind = 'status' | 'drawer' | 'quote';

export interface TileImage {
  src: string;
  alt: string;
  /** object-position，用于局部裁切证据图 */
  position?: string;
}

export interface PostEditorial {
  tone: TileTone;
  eyebrow: string;
  /** 卡片角上的手写短句 */
  hand?: string;
  quote?: string;
  image?: TileImage;
  /**
   * 以下都是「这张卡片上的装饰文案」，不填就不渲染或退回通用值。
   * 换文章进同一个槽位时改这里，不用动 tiles.tsx。
   */
  /** 封面标题的手工断行，拼起来必须等于真实标题 */
  coverLines?: string[];
  /** 图号（FIG.01 / FIG.02）与封面证据图的图注 */
  figureNo?: string;
  figureCaption?: string;
  /** 书脊上的两行数字 */
  nums?: string[];
  seal?: string;
  brand?: string;
  anno?: string;
  /** 小方块的热力示意图 */
  heat?: TileImage;
  /** 影像卡的裁切位置（不填用该槽位的默认裁切） */
  imagePosition?: string;
  /** 索引卡上的手写公式 */
  formula?: string;
  /** 拉引的编号后缀 */
  cue?: string;
}

/** 追加位之外的正文卡，缺省装饰值沿用本期设计稿 */
export const tileDefaults = {
  figureNo: 'FIG.01',
  brand: '读片 · VOL.07',
  cue: 'S04',
} as const;

export const postEditorial: Record<string, PostEditorial> = {
  'contract-preaudit-agent': {
    tone: 'cover',
    eyebrow: '本期封面 / COVER STORY',
    hand: '判定权收回来那天，我们才敢上线。',
    quote: '预审要的不是「看起来聪明」，是确定。',
    coverLines: ['合同预审智能体:', 'Dify 抽取 + 纯规则', '判定的确定性设计'],
    figureNo: 'FIG.01',
    figureCaption: '判定结论页 · 局部去饱和 · 200%',
    cue: 'S04',
    image: {
      src: '/showcase/projects/contract-report.webp',
      alt: '智能合同预审报告界面：三单比对总表与判定结论',
      position: '100% 78%',
    },
  },
  'jiayu-lowcode-migration': {
    tone: 'spine',
    eyebrow: '书脊 / SPINE',
    hand: '2,194 个文件之后，先学会回滚。',
    nums: ['3594 FILES', '219 S'],
    seal: '迁移',
    brand: '读片 · VOL.07 · P.03',
    anno: '2 列 / 竖排 / 1.5°',
    image: {
      src: '/showcase/projects/taxi-architecture.svg',
      alt: '出租车运营管理平台架构图',
    },
  },
  'cnn-ct-segmentation': {
    tone: 'image',
    eyebrow: '影像 / IMAGE',
    hand: '这是最像读片的一篇。',
    figureNo: 'FIG.02',
    image: {
      src: '/showcase/projects/lite-mamba.webp',
      alt: 'U-Net 肺部 CT 分割三联图：原图 / 预测 / 标注',
      position: '50% 50%',
    },
  },
  'rag-clinical-qa': {
    tone: 'index',
    eyebrow: '索引卡 / INDEX CARD',
    hand: '检索增强，不是把模型喂胖。',
    formula: '检索增强 ＞ 直接微调',
  },
  'gradcam-interpretability': {
    tone: 'small',
    eyebrow: '小方块 / SMALL',
    hand: '红 = 模型在看我这里。',
    heat: {
      src: '/showcase/projects/lite-mamba.webp',
      alt: 'Grad-CAM 热力图示意：模型注视区域',
    },
  },
  'deploy-fastapi': {
    tone: 'ticket',
    eyebrow: '票根 / TICKET',
    hand: '模型上线，才算做完。',
  },
  'study-notes-ml': {
    tone: 'note',
    eyebrow: '便签 / NOTE',
    hand: '一线视角：阻力往往不在算法。',
  },
  'mes-lowcode-demand-archaeology': {
    tone: 'list',
    eyebrow: '新入册 / NEW IN THIS ISSUE',
    hand: '该记的取舍写下来，才算做完。',
  },
  'hospital-ai-requirements': {
    tone: 'list',
    eyebrow: '新入册 / NEW IN THIS ISSUE',
    hand: '六类需求，六种第一问；同一栏写回退。',
  },
};

export interface WritingStatus {
  /** 展示用时间 */
  updatedLabel: string;
  deletedChars: number;
  draftVersion: number;
  listening?: { artist: string; track: string };
  trace: string[];
}

export const writingStatus: Record<string, WritingStatus> = {
  'contract-preaudit-agent': {
    updatedLabel: '10 月 17 日 02:14',
    deletedChars: 312,
    draftVersion: 4,
    listening: { artist: 'Ryuichi Sakamoto', track: 'async' },
    trace: [
      '初稿 09.28 · 删掉 3 个案例',
      '重构 2 次 · 保留 1 条反对意见',
      '删掉 312 字 · 留下 1 个没想通的问题',
    ],
  },
};

export interface ArticleAnchor {
  kind: 'pause' | 'graphite';
  quote: string;
  note: string;
  label: string;
  /** 插在某个 H2 章节之前（匹配标题开头） */
  beforeHeading?: string;
  /** 插在文末尾注 blockquote 之前 */
  beforeTailQuote?: boolean;
}

export interface ArticleMarginalia {
  /** 挂在某个 H2 章节之后（匹配标题开头） */
  afterHeading: string;
  text: string;
  tone: 'red' | 'blue' | 'pencil';
  meta?: string;
}

export interface ArticleEditorial {
  kicker: string;
  anchors?: ArticleAnchor[];
  marginalia?: ArticleMarginalia[];
  writingStatus?: WritingStatus;
  endNote?: string;
}

export const articleEditorial: Record<string, ArticleEditorial> = {
  'contract-preaudit-agent': {
    kicker: 'ISSUE 07 / 工程 / 判定与解释分离',
    anchors: [
      {
        kind: 'pause',
        beforeHeading: '规则体系',
        label: 'PAUSE A · 40–50%',
        quote: '预审要的不是「看起来聪明」，是确定。',
        note: '这里故意空着，让眼睛休息。',
      },
      {
        kind: 'graphite',
        beforeTailQuote: true,
        label: 'PAUSE B · 84–92%',
        quote: '可信度不来自更大的模型，而来自那条把判定权收回来的边界。',
        note: '没光的时候，只剩一句话。',
      },
    ],
    marginalia: [
      { afterHeading: '痛点', text: '这里删掉了两段「模型很聪明」的话。', tone: 'red', meta: 'MARGINALIA 01' },
      { afterHeading: '三层架构', text: '判定权收回来那天，我们才敢上线。', tone: 'blue', meta: 'MARGINALIA 02' },
      { afterHeading: '规则体系', text: '写这段时在听 async，第 3 首循环了四遍。', tone: 'pencil', meta: 'MARGINALIA 03' },
      { afterHeading: '用对抗测试换质量', text: '这个数字不是模型给的，是测出来的。', tone: 'red', meta: 'MARGINALIA 04' },
    ],
    writingStatus: writingStatus['contract-preaudit-agent'],
    endNote: '保留的那条反对意见，在下一篇里。',
  },
};

export interface NotebookData {
  editorial: string;
  signature: string;
  contentsNote: string;
  knowledge: string[];
  reads: string[];
  unsent: string[];
  colophon: string;
}

export const notebook: NotebookData = {
  editorial:
    '这一期没有主题。只是把最近没想明白的几件事摊在桌上：一份合同的判定权该交给谁，一个 32B 模型怎么才算跑得稳，以及为什么每次迁移都得先学会回滚。如果非要有个主题，大概是——把「看起来聪明」换成「可以复核」。',
  signature: '北省，十月，于武汉',
  contentsNote: '拼贴九篇。按故事重量排版，不按日期。',
  knowledge: ['Agent 记忆系统', '上下文工程', '评估基础设施搭建', '幻觉治理专题'],
  reads: ['《多智能体协作设计》', '《AI 编码质量防线》', '《合同预审智能体》第 4 版草稿'],
  unsent: ['关于「轻」的一次失败尝试', '把 84% 讲清楚，比做到 84% 更难', '迁移之后，我把回滚脚本留了三个月'],
  colophon: '本刊无广告，只有一些没来得及删的注脚。',
};

/**
 * 拼贴目录的全部数据结构，组件只认这些，不再写死文章 id。
 *
 * - 文章卡：postEditorial 的声明顺序 = 目录编号 = 入场次序，形态由 tone 决定。
 * - 边角料卡：collageMarginalia 用 anchor 声明「排在第几篇文章之后」。
 * - 追加位：tone = 'list'，任意篇数共用一个槽位，不需要新增 CSS。
 */

/** 形态 → CSS 槽位名（真正的栅格规则在 styles/design/posts-editorial.css） */
export const cellByTone: Record<TileTone, string> = {
  cover: 'a',
  spine: 'b',
  image: 'c',
  small: 'd1',
  index: 'd2',
  ticket: 'd3',
  note: 'f',
  list: 'h',
};

export interface CollageMarginal {
  kind: MarginalKind;
  /** CSS 槽位名 */
  cell: string;
  /** 排在第几篇正文卡之后（编号从 1 开始，超出篇数则排到末尾） */
  anchor: number;
  /** 引用的文章：status 取它的写作状态，quote 取它的引文 */
  ref?: string;
}

export const collageMarginalia: CollageMarginal[] = [
  { kind: 'status', cell: 'c2', anchor: 3, ref: 'contract-preaudit-agent' },
  { kind: 'drawer', cell: 'e', anchor: 6 },
  { kind: 'quote', cell: 'g', anchor: 7, ref: 'contract-preaudit-agent' },
];

/** 本期编进拼贴的文章 id（声明顺序即编号顺序） */
export const collageArticles = Object.keys(postEditorial);

export function editorialFor(post: Post | undefined): PostEditorial | undefined {
  return post ? postEditorial[post.id] : undefined;
}
