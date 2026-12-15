/**
 * 作品/项目数据（摘要层）：8 个工程项目 + 本站元案例。
 *
 * 文案原则：
 * - 只写简历 PDF、README、设计文档或代码里能查到的事实。
 * - 查不到的写 `pending: true` / 「待补充」，不编造。
 * - 客户项目默认使用「某制造企业 / 某出行运营企业 / 某能源国企」等代称；
 *   重庆超力 MES 经本人确认可具名，截图仍需裁剪与脱敏。
 *
 * 体积说明：why / solution / replay / decisions / tradeoffs / 关联与来源等重文本
 * 已拆到 work-details.ts，仅详情页加载；这里只保留首页/列表/知识库共用的摘要。
 */

export type WorkStatus = 'live' | 'iterating' | 'archived';
export type WorkLayer = 'agent' | 'model' | 'service' | 'system' | 'delivery' | 'meta';
export type WorkKind = 'project' | 'meta';
export type { ReplayEvent, WorkLink, WorkDetail } from './work-details';

export interface WorkMetric {
  value: string;
  label: string;
  source?: string;
  pending?: boolean;
}

export interface WorkEvidence {
  kind: 'image' | 'diagram' | 'code' | 'replay' | 'metric' | 'link';
  src?: string;
  caption?: string;
  pending?: boolean;
  redacted?: boolean;
}

export interface WorkSummary {
  slug: string;
  no: string;
  title: string;
  shortTitle?: string;
  tagline: string;
  kind: WorkKind;
  layer: WorkLayer;
  status: WorkStatus;
  period: string;
  /** 兼容旧页面 */
  date: string;
  role: string;
  stack: string[];
  metrics: WorkMetric[];
  evidence: WorkEvidence[];
  relatedWiki: string[];
  privacy: 'public' | 'redacted' | 'diagram-only';
}

/** 列表 / 首页 / 通用卡片使用的摘要类型（详情字段见 WorkDetail）。 */
export type Work = WorkSummary;

export const works: WorkSummary[] = [
  {
    "slug": "contract-agent",
    "no": "P-01",
    "title": "合同预审智能体",
    "shortTitle": "合同预审",
    "tagline": "让大模型只负责看懂合同，判定交给纯规则引擎——确定性 100%。",
    "kind": "project",
    "layer": "agent",
    "status": "live",
    "period": "2026.06 – 2026.07",
    "date": "2026",
    "role": "独立负责设计 → 开发 → 生产对接（7 周）",
    "stack": [
      "Spring Boot 3",
      "Vue3",
      "TypeScript",
      "Dify",
      "MySQL / Redis",
      "OpenAI API",
      "SSE"
    ],
    "metrics": [
      {
        "value": "100%",
        "label": "判定确定性",
        "source": "简历 PDF"
      },
      {
        "value": "30–90s",
        "label": "端到端三单预审",
        "source": "简历 PDF"
      },
      {
        "value": "<100ms",
        "label": "单字段判定",
        "source": "简历 PDF"
      },
      {
        "value": "84.0%",
        "label": "核心字段准确率（50 份真实合同）",
        "source": "简历 PDF"
      },
      {
        "value": "9.8%→0",
        "label": "字段编造率",
        "source": "简历 PDF"
      },
      {
        "value": "354",
        "label": "单测 / 45 个测试类",
        "source": "简历 PDF"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/contract-report.webp",
        "caption": "合同预审报告 · 设计稿（无客户数据）",
        "redacted": false
      },
      {
        "kind": "diagram",
        "caption": "Dify 抽取 → 语义对齐 → 纯 Java 规则引擎（5 种规则模式）"
      },
      {
        "kind": "code",
        "caption": "规则 DSL：52+ 算子 / 20 模板 / 21 配置接口；新增合同类型零代码"
      }
    ],
    "privacy": "redacted",
    "relatedWiki": [
      "Agent_Architecture_Wiki",
      "AI_Coding_Quality_Gate_Wiki",
      "Agent_Observability_Security_Wiki",
      "Hallucination_Governance_Wiki",
      "Domain_Deployment_Wiki"
    ]
  },
  {
    "slug": "lite-mamba",
    "no": "P-02",
    "title": "Lite-Mamba 医学影像分割与可视化平台",
    "shortTitle": "Lite-Mamba",
    "tagline": "自己上 HPC 训练分割模型，再把 16 组对照实验和在线推理做成一个平台。",
    "kind": "project",
    "layer": "model",
    "status": "live",
    "period": "2026",
    "date": "2026",
    "role": "独立：模型训练、对照实验、可视化平台全栈",
    "stack": [
      "PyTorch",
      "MONAI",
      "FastAPI",
      "Vue3",
      "TypeScript",
      "ECharts",
      "Docker / Nginx"
    ],
    "metrics": [
      {
        "value": "−83.9%",
        "label": "参数量（67.7M → 10.9M）",
        "source": "简历 PDF"
      },
      {
        "value": "−86.5%",
        "label": "计算量",
        "source": "简历 PDF"
      },
      {
        "value": "0.879",
        "label": "Dice（仅降 0.97pt）",
        "source": "简历 PDF"
      },
      {
        "value": "4.73",
        "label": "HD95（基线 4.92）",
        "source": "简历 PDF"
      },
      {
        "value": "1251",
        "label": "例 4 模态 MRI（BraTS2023）",
        "source": "简历 PDF"
      },
      {
        "value": "16",
        "label": "组对照实验",
        "source": "简历 PDF"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/lite-mamba-study.webp",
        "caption": "Lite-Mamba · 16 组对照与影像阅片（BraTS2023 公开数据集）",
        "redacted": true
      },
      {
        "kind": "image",
        "src": "/showcase/projects/lite-mamba.webp",
        "caption": "BraTS2023：Image / Prediction / Ground Truth（公开数据集）",
        "redacted": false
      },
      {
        "kind": "diagram",
        "caption": "训练 → 16 组对照 → 在线推理 → 四类报告导出"
      },
      {
        "kind": "link",
        "caption": "GitHub：Lite-Mamba-Visualization"
      }
    ],
    "privacy": "public",
    "relatedWiki": [
      "Eval_Infrastructure_Wiki",
      "Research_Agent_Workflow_Wiki"
    ]
  },
  {
    "slug": "qwen3-inference",
    "no": "P-03",
    "title": "Qwen3 在线推理服务",
    "shortTitle": "Qwen3 服务",
    "tagline": "把一个 32B 模型供成稳定在线的 API，每个请求的首字时延都有据可查。",
    "kind": "project",
    "layer": "service",
    "status": "iterating",
    "period": "2026",
    "date": "2026",
    "role": "独立：部署、接口封装、性能遥测、异构硬件适配",
    "stack": [
      "Qwen3-VL-32B",
      "BGE-M3",
      "PyTorch / Transformers",
      "FastAPI",
      "SSE",
      "A800 / H800 / 昇腾 910B"
    ],
    "metrics": [
      {
        "value": "412ms",
        "label": "TTFT（首字时延）",
        "source": "项目记录（待复核）"
      },
      {
        "value": "32B",
        "label": "Qwen3-VL-32B",
        "source": "简历 PDF"
      },
      {
        "value": "~70GB",
        "label": "bfloat16 双服务显存",
        "source": "简历 PDF"
      },
      {
        "value": "171",
        "label": "条逐请求遥测",
        "source": "简历 PDF"
      },
      {
        "value": "2",
        "label": "服务：LLM + Embedding",
        "source": "简历 PDF"
      },
      {
        "value": "OpenAI",
        "label": "兼容 API",
        "source": "llm_service.py"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/qwen3-service-trace.webp",
        "caption": "Qwen3 在线推理服务 · 遥测链路（数据来源：简历 PDF / 项目记录）",
        "redacted": true
      },
      {
        "kind": "code",
        "caption": "FastAPI + SSE + TextIteratorStreamer（代码片段）"
      },
      {
        "kind": "diagram",
        "caption": "请求 → 流式生成 → 遥测 JSONL → 自愈脚本"
      },
      {
        "kind": "metric",
        "caption": "TTFT / token / GPU / 显存逐请求记录",
        "pending": true
      }
    ],
    "privacy": "public",
    "relatedWiki": [
      "Agent_Tools_Selection_Wiki",
      "Domestic_Toolchain_Wiki",
      "Agent_Economics_Wiki"
    ]
  },
  {
    "slug": "mes-system",
    "no": "P-04",
    "title": "重庆超力 · 追溯 MES 系统",
    "shortTitle": "超力 MES",
    "tagline": "电动压缩机总成装配线的追溯型 MES：以 SN 为主码，把工单、报工、质量、仓储与 PLC 采集串成一条只增不改的链。",
    "kind": "project",
    "layer": "system",
    "status": "iterating",
    "period": "2026.07 – 2026.11",
    "date": "2026",
    "role": "项目组核心开发：工单全生命周期、SN 追溯、PLC 采集与报表；需求对接 → 建模 → 开发 → 上线",
    "stack": [
      "Spring Boot 3.3.1",
      "JDK 17",
      "MyBatis-Plus",
      "Flowable 7",
      "MySQL 8 三库",
      "Redis",
      "Vue 3.4",
      "Element Plus",
      "Avue",
      "PLC 上位机",
      "QCData"
    ],
    "metrics": [
      {
        "value": "67 项",
        "label": "功能分 10 组",
        "source": "MES功能清单与逐项说明-20261110"
      },
      {
        "value": "65 张",
        "label": "mes_* 业务表",
        "source": "MES数据库表治理梳理报告-20261125"
      },
      {
        "value": "18 工位",
        "label": "19 道工序 · 两线 + 磨合线",
        "source": "MES-全流程与PLC-SN追溯方案-20261028"
      },
      {
        "value": "160.3 万",
        "label": "PLC 采集行（截至 2026-11-20）",
        "source": "生产实测"
      },
      {
        "value": "8,029",
        "label": "报工记录 · 1 SN = 1 件",
        "source": "生产实测"
      },
      {
        "value": "69 条",
        "label": "接口回归断言全绿",
        "source": "交付与验证报告"
      },
      {
        "value": "5 仓 15 位",
        "label": "仓储台账默认排线边仓",
        "source": "MES功能清单"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/mes-system-trace.webp",
        "caption": "追溯 MES · 主链路与实测界面（界面已脱敏）",
        "redacted": true
      },
      {
        "kind": "image",
        "src": "/showcase/projects/mes-trace-center.webp",
        "caption": "追溯中心 · 按工序追溯；已裁掉平台标识并对序列号做马赛克",
        "redacted": true
      },
      {
        "kind": "diagram",
        "src": "/showcase/projects/mes-trace-chain.svg",
        "caption": "八段事件边 · 三码入口 · 事件边只增不改（示意图）"
      },
      {
        "kind": "code",
        "src": "/showcase/projects/mes-gate-code.svg",
        "caption": "开工前序完备门控与报工口径（代码示意）"
      }
    ],
    "privacy": "redacted",
    "relatedWiki": [
      "AI_Coding_Quality_Gate_Wiki",
      "Vibe_Coding_Methodology_Wiki",
      "LLM_Wiki"
    ]
  },
  {
    "slug": "taxi-platform",
    "no": "P-05",
    "title": "出租车运营管理平台重构",
    "shortTitle": "出租车平台",
    "tagline": "把 PHP + Vue2 双栈单体迁到 Spring Boot 3 + Vue3，92 张表零丢失。",
    "kind": "project",
    "layer": "delivery",
    "status": "live",
    "period": "2026.06 – 2026.09",
    "date": "2026",
    "role": "独立负责需求对接 → 开发升级 → 灰度测试 → 上线部署",
    "stack": [
      "Spring Boot 3.3",
      "JDK 17",
      "MyBatis Plus",
      "Flowable 7",
      "Vue3.4",
      "Vite 5",
      "TypeScript",
      "Element Plus",
      "Avue",
      "MySQL 三库 / Redis"
    ],
    "metrics": [
      {
        "value": "92",
        "label": "张业务表",
        "source": "简历 PDF"
      },
      {
        "value": "88",
        "label": "表对账 src_only=0",
        "source": "简历 PDF"
      },
      {
        "value": "0",
        "label": "数据丢失",
        "source": "简历 PDF"
      },
      {
        "value": "3 个月",
        "label": "生产切换",
        "source": "简历 PDF"
      },
      {
        "value": "1,416",
        "label": "行脏数据治理",
        "source": "简历 PDF"
      },
      {
        "value": "62,804",
        "label": "行重复数据",
        "source": "简历 PDF"
      },
      {
        "value": "975→150ms",
        "label": "首页聚合（11 条 SQL → 2 条）",
        "source": "简历 PDF"
      },
      {
        "value": "349→11.2ms",
        "label": "单车欠费统计",
        "source": "简历 PDF"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/taxi-migration-map.webp",
        "caption": "出租车平台迁移 · 迁移与对账管线（客户数据已脱敏）",
        "redacted": true
      },
      {
        "kind": "image",
        "src": "/showcase/projects/taxi-architecture.svg",
        "caption": "低代码分层架构 · 已替换企业名",
        "redacted": true
      },
      {
        "kind": "diagram",
        "caption": "水位增量 + 主键/时间戳兜底 + 幂等清洗 + 三重对账"
      },
      {
        "kind": "metric",
        "caption": "对账与性能治理数字（简历 PDF）"
      }
    ],
    "privacy": "redacted",
    "relatedWiki": [
      "Vibe_Coding_Methodology_Wiki",
      "AI_Coding_Quality_Gate_Wiki",
      "Domain_Deployment_Wiki"
    ]
  },
  {
    "slug": "unionplore",
    "no": "P-06",
    "title": "UnionPlore 在线教育平台",
    "shortTitle": "UnionPlore",
    "tagline": "若依深度二开：课程/课件、弹幕、Gitea 集成，4C 国赛三等奖。",
    "kind": "project",
    "layer": "system",
    "status": "archived",
    "period": "2026",
    "date": "2026",
    "role": "参赛作品 · 团队分工待确认",
    "stack": [
      "Spring Boot 3.5",
      "Java 17 / 21",
      "MyBatis Plus",
      "Redis",
      "Netty WebSocket",
      "Vue 3.5",
      "Vite 6",
      "Element Plus",
      "Gitea API"
    ],
    "metrics": [
      {
        "value": "国家三等奖",
        "label": "2026 全国 4C Web 开发挑战赛",
        "source": "简历 PDF"
      },
      {
        "value": "8 篇",
        "label": "Code-Wiki 文档",
        "source": "4C/Code-Wiki"
      },
      {
        "value": "Netty",
        "label": "WebSocket 弹幕（:8088）",
        "source": "Code-Wiki"
      },
      {
        "value": "Gitea",
        "label": "组织/仓库/用户/权限集成",
        "source": "Code-Wiki"
      },
      {
        "value": "3.9.0",
        "label": "若依二开基线",
        "source": "pom.xml"
      },
      {
        "value": "前后端分离",
        "label": "Spring Boot + Vue3",
        "source": "Code-Wiki"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/unionplore-platform-map.webp",
        "caption": "UnionPlore · 模块结构（参赛作品，团队分工待确认）",
        "redacted": true
      },
      {
        "kind": "diagram",
        "caption": "若依二开架构：课程/课件、弹幕、Gitea 集成、学生聚合"
      },
      {
        "kind": "code",
        "caption": "Netty WebSocket 弹幕 + HTTP 持久化"
      },
      {
        "kind": "metric",
        "caption": "4C Web 开发挑战赛国家三等奖（证书待补）",
        "pending": true
      }
    ],
    "privacy": "public",
    "relatedWiki": [
      "AI_Coding_Quality_Gate_Wiki",
      "Vibe_Coding_Methodology_Wiki"
    ]
  },
  {
    "slug": "scp-rpa",
    "no": "P-07",
    "title": "SCP 跨账号取数 MVP",
    "shortTitle": "SCP 取数",
    "tagline": "RPA 做执行，Dify 做总控，人只登录：把四个账号的重复取数压成一次触发。",
    "kind": "project",
    "layer": "agent",
    "status": "iterating",
    "period": "2026.09",
    "date": "2026",
    "role": "方案设计与 Phase 1 原型（角色待确认）",
    "stack": [
      "Python 3.13",
      "FastAPI",
      "pydantic",
      "pandas / openpyxl",
      "pytest",
      "UIA / OCR",
      "Dify",
      "SHA-256 审计链"
    ],
    "metrics": [
      {
        "value": "66",
        "label": "测试全绿",
        "source": "CODEBUDDY.md"
      },
      {
        "value": "14",
        "label": "条 ADR",
        "source": "MVP 方案 v2"
      },
      {
        "value": "4 账号",
        "label": "× 4 台现役办公机（串行）",
        "source": "MVP 方案"
      },
      {
        "value": "3 周",
        "label": "MVP 可行性结论",
        "source": "MVP 汇报"
      },
      {
        "value": "≈0",
        "label": "许可费（开源 A 轨）",
        "source": "MVP 汇报"
      },
      {
        "value": "Phase 1",
        "label": "合成数据全链路可运行",
        "source": "CODEBUDDY.md"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/scp-collection-flow.webp",
        "caption": "SCP 跨账号取数 MVP · 4 账号 × 5 切片采集链路（Phase 1 合成数据）",
        "redacted": true
      },
      {
        "kind": "image",
        "src": "/showcase/projects/scp-architecture.svg",
        "caption": "RPA 执行 + Dify 总控 · 架构图（无客户数据）",
        "redacted": true
      },
      {
        "kind": "diagram",
        "caption": "4 账号 × 5 切片串行；断点续采；oracle 硬判据"
      },
      {
        "kind": "code",
        "caption": "Collector 四方法 + 四要素审计 + SHA-256 哈希链"
      }
    ],
    "privacy": "diagram-only",
    "relatedWiki": [
      "Agent_Architecture_Wiki",
      "Agent_Observability_Security_Wiki",
      "Multi_Agent_Security_Wiki",
      "Domain_Deployment_Wiki"
    ]
  },
  {
    "slug": "llm-wiki",
    "no": "P-08",
    "title": "LLM 知识库 · 本站",
    "shortTitle": "本站 / 知识库",
    "tagline": "40 篇 Agent 知识互相链接成图谱，而且它自己就是一件作品。",
    "kind": "meta",
    "layer": "meta",
    "status": "live",
    "period": "2026",
    "date": "2026",
    "role": "独立：内容、设计系统、前端实现",
    "stack": [
      "React 18",
      "TypeScript",
      "Vite",
      "Tailwind",
      "marked + DOMPurify"
    ],
    "metrics": [
      {
        "value": "40",
        "label": "篇知识文档",
        "source": "src/content/wiki"
      },
      {
        "value": "5 层",
        "label": "理论 / 选型 / 方法论 / 规范 / FDE",
        "source": "wiki/index.ts"
      },
      {
        "value": "8",
        "label": "篇文章",
        "source": "posts.ts"
      },
      {
        "value": "1 套",
        "label": "统一设计系统（本次重做）",
        "source": "本站"
      }
    ],
    "evidence": [
      {
        "kind": "image",
        "src": "/showcase/projects/llm-wiki-lightbox.webp",
        "caption": "LLM 知识库 · 40 篇 / 162 条互链 / 3 条阅读路径（本站 wiki 实拍）",
        "redacted": false
      },
      {
        "kind": "diagram",
        "caption": "五层知识库 + 互链图谱 + 站内阅读路径"
      },
      {
        "kind": "code",
        "caption": "Markdown 互链改写 / 懒加载 / 目录与阅读进度"
      }
    ],
    "privacy": "public",
    "relatedWiki": [
      "Agent_Memory_Wiki",
      "Memory_Engineering_Wiki",
      "Memory_Security_Wiki"
    ]
  }
];

export const workStatusLabels: Record<WorkStatus, string> = {
  live: '在线',
  iterating: '迭代中',
  archived: '已归档',
};

export const workLayerLabels: Record<WorkLayer, string> = {
  agent: 'AI Agent / 规则',
  model: '模型 / 影像',
  service: '推理服务',
  system: '业务系统',
  delivery: '迁移 / 交付',
  meta: '本站',
};

export function findWork(slug: string): Work | undefined {
  return works.find(w => w.slug === slug);
}

export const projectWorks = works.filter(w => w.kind === 'project');
