/**
 * 站点身份、导航与联系方式的单一真相源。
 *
 * 隐私约定：
 * - 这里只出现脱敏手机号；完整号码不进入源码、构建产物或公开 PDF。
 * - 如确需公开完整号码，在本地 .env.local 设置 VITE_PUBLIC_PHONE /
 *   VITE_SHOW_PUBLIC_PHONE=true 后重新构建，并自行承担公开风险。
 */

export interface ContactConfig {
  email: string;
  github: string;
  location: string;
  phoneMasked: string;
  phonePublic: boolean;
  wechatQr?: string;
}

export interface SiteConfig {
  /** 页面标题 / SEO 用 */
  title: string;
  /** 主署名 */
  name: string;
  /** 兼容旧组件的 author 字段 */
  author: string;
  /** 笔名 / 视觉符号 */
  handle: string;
  role: string;
  tagline: string;
  kicker: string;
  bio: string;
  targetRole: string;
  graduation: string;
  availability: string;
  avatar: string;
  url?: string;
  resumePdf: string;
  intro: string[];
  research: string[];
  principles: { title: string; body: string }[];
  contact: ContactConfig;
  /** 兼容旧组件 */
  email: string;
  github: string;
  location: string;
}

export const site: SiteConfig = {
  title: '张栋栋 · AI 产品 / 全栈开发',
  name: '张栋栋',
  author: '张栋栋',
  handle: '北省',
  role: 'FDE · 全栈开发 · AI 应用交付',
  tagline: '让模型，在真实系统里跑起来。',
  kicker: '从一张切片，到一条产线。',
  bio:
    '智能医学工程 2027 届。先在武汉做企业系统交付：出租车平台重构迁移、重庆超力追溯 MES；2026.11 起在福鑫数科做「AI + 医疗」产品——生成式电子病历、病历内涵质控与智能预问诊。写代码，也问需求。',
  targetRole: 'FDE / 全栈开发（AI 应用交付 · AI + 医疗 / 工业）',
  graduation: '2027 届',
  availability: '可实习 · 2027 届',
  avatar: '/avatar-800.jpg',
  url: 'https://beishengi.github.io/Blog/',
  resumePdf: '/resume/zhangdongdong-resume-2026-12.pdf',
  intro: [
    '我是张栋栋，湖北医药学院智能医学工程 2027 届。专业训练让我习惯先看证据：一张影像、一组对照实验、一份能复现的报告。',
    '我更喜欢把这些东西送进系统：把分割模型压到能部署的体积，把 32B 模型做成别人能稳定调用的 API，把合同判定从「模型觉得」改成「规则可查」，把 MES 的追溯链做到任意 SN 都能回放。',
    '2026.11 起我在福鑫数科做 AI 产品工程师，面对的是医院里的生成式电子病历、病历内涵质控与智能预问诊。工程那一套没有作废：需求最后仍要落成字段、接口和一条能回滚的变更。',
    '这个站点既是对外的作品集，也是我自己的知识系统：40 篇 Agent / RAG / 评测 / FDE 交付文档互相链接，文章记录做法与踩坑。',
  ],
  research: [
    'AI 医疗产品：生成式电子病历、病历内涵质控、智能预问诊的需求调研、PRD 与实施交付',
    '大模型应用开发：RAG 知识库、Agent 编排与工具调用（Dify / RAGFlow / LangChain）',
    '模型部署与推理服务化：Qwen3-VL 流式服务、量化加速（A800 / H800 / 昇腾 910B）',
    '企业系统全栈交付：Spring Boot / Vue3，MES 追溯与旧系统迁移',
  ],
  principles: [
    { title: '先算账，再优化', body: '训练看参数量、FLOPs、Dice、HD95；服务看首字时延、吞吐、显存。没有账本的优化只是换一版参数赌一把。' },
    { title: '判定与解释分离', body: '合同预审里，大模型只负责抽取与对齐，判定由纯规则引擎产出。解释可以对话，判定表不能被动摇。' },
    { title: '先问谁签字', body: '制造业验收看状态机与追溯链；医院验收看「谁在用、谁签字、出错谁兜底」。需求先落到人，再落到字段。' },
    { title: '低置信度转人工', body: '错误的「OK」比缺失更危险。抽取置信度低于阈值的字段不进判定链，宁可让人多看两条。' },
    { title: '把未做之事写下来', body: '每件作品的取舍都记录「没做什么、为什么」。决策记录里最贵的一栏，往往是没做的那一行。' },
    { title: '交付要能回滚', body: '迁移有三重对账和三级回滚；长任务有断点续采和自愈脚本。能回滚，才敢上线。' },
  ],
  contact: {
    email: '1611045292@qq.com',
    github: 'beishengI',
    location: '湖北 · 武汉',
    phoneMasked: '153****3881',
    phonePublic: false,
    wechatQr: '/wechat-qr-240.png',
  },
  email: '1611045292@qq.com',
  github: 'beishengI',
  location: '湖北 · 武汉',
};

export const nav = [
  { label: '读片台', href: '/' },
  { label: '项目', href: '/work' },
  { label: '文章', href: '/posts' },
  { label: '知识库', href: '/wiki' },
  { label: '简历', href: '/resume' },
  { label: '关于', href: '/about' },
];

export const features = {
  search: true,
  toc: true,
  readingTime: true,
  comments: true,
};

/**
 * 构建时可选公开完整号码；默认不注入。
 * 用 try/?? 是因为这份数据也会被 scripts/gen-rss.mjs 用 esbuild 打包给 Node，
 * 那里没有 import.meta.env；浏览器构建时 Vite 会注入完整 env 对象。
 */
const env = (() => {
  try {
    return ((import.meta as unknown as { env?: Record<string, string | undefined> }).env) ?? {};
  } catch {
    return {};
  }
})();

export const publicPhone = (() => {
  const raw = env.VITE_PUBLIC_PHONE?.trim();
  return env.VITE_SHOW_PUBLIC_PHONE === 'true' && raw ? raw : '';
})();
