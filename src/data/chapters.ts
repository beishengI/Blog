/** 能力链五章：感知 → 理解 → 决策 → 执行 → 交付。 */
export interface ChapterMetric {
  value: string;
  label: string;
  note?: string;
}

export interface Chapter {
  no: string;
  title: string;
  en: string;
  lede: string;
  verdict: string;
  metrics: ChapterMetric[];
  slugs: string[];
}

export const chapters: Chapter[] = [
  {
    no: '01',
    title: '感知',
    en: 'PERCEIVE',
    lede: '先把影像变成可计算的对象：轻量模型、16 组对照、三视图与在线推理。',
    verdict: '模型小了近 84%，精度只掉 0.97pt。',
    metrics: [
      { value: '−83.9%', label: '参数量 · 67.7M → 10.9M' },
      { value: '−86.5%', label: '计算量 · FLOPs' },
      { value: '0.879', label: 'Dice · 仅降 0.97pt' },
      { value: '16 组', label: '对照实验 · E001–E016' },
    ],
    slugs: ['lite-mamba'],
  },
  {
    no: '02',
    title: '理解',
    en: 'UNDERSTAND',
    lede: '把多模态输入变成可调用的服务：32B 单卡、流式输出、逐请求遥测。',
    verdict: '把 32B 模型，供成一条有账本、会自愈的在线服务。',
    metrics: [
      { value: '412ms', label: 'TTFT · 首字时延', note: '待复核' },
      { value: '32B', label: 'Qwen3-VL-32B · 单卡 A800 80GB' },
      { value: '171 条', label: '逐请求遥测 · JSONL' },
      { value: '2 服务', label: 'LLM + Embedding' },
    ],
    slugs: ['qwen3-inference'],
  },
  {
    no: '03',
    title: '决策',
    en: 'DECIDE',
    lede: '在高风险场景里，让判定可复现：规则引擎、防幻觉护栏、RPA 执行 + Dify 总控。',
    verdict: '让模型理解，让规则、证据与闸门做最后决定。',
    metrics: [
      { value: '100%', label: '合同预审 · 判定确定性' },
      { value: '66', label: '测试全绿 · SCP 取数' },
      { value: '14 条', label: 'ADR · 架构决策记录' },
      { value: '4 × 5', label: '4 账号 × 5 切片 · 串行采集' },
    ],
    slugs: ['contract-agent', 'scp-rpa'],
  },
  {
    no: '04',
    title: '执行',
    en: 'EXECUTE',
    lede: '把决策落进业务系统：MES 状态机与追溯、若依二开的课程平台与实时弹幕。',
    verdict: '一边是 18 个工位的追溯链，一边是课堂里的实时弹幕。',
    metrics: [
      { value: '67 项', label: 'MES 功能 · 10 组' },
      { value: '18 工位', label: '19 道工序 · 两条装配线 + 磨合线' },
      { value: '国家三等奖', label: '4C Web 开发挑战赛' },
      { value: '8 篇', label: 'Code-Wiki 文档' },
    ],
    slugs: ['mes-system', 'unionplore'],
  },
  {
    no: '05',
    title: '交付',
    en: 'DELIVER',
    lede: '最后一公里：92 张表迁移、三重对账、性能治理、三级回滚——上线且零丢失。',
    verdict: '92 张表，3 个月，0 数据丢失。',
    metrics: [
      { value: '92 张', label: '业务表 · 6.9 万条数据 / 5.1G 附件' },
      { value: '88 表', label: '对账 · src_only=0' },
      { value: '0', label: '数据丢失' },
      { value: '3 个月', label: '生产切换 · 5 / 30 / 60 分钟三级回滚' },
    ],
    slugs: ['taxi-platform'],
  },
];

/** 桌面 pinned 影院的高度（vh）：五章判读不再重复 7 张项目卡，行程收紧到 320vh。 */
export const CINEMA_PIN_VH = chapters.length * 58 + 30;
