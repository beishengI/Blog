/**
 * 作品详情内容（问题、方案、回放、决策、取舍、来源等）。
 * 仅 /work/:slug 详情页按需加载；首页与列表只读 works.ts 的摘要数据。
 * 该文件由原 works.ts 拆分而来：内容为单一真相来源，不与摘要重复。
 */

export type ReplayEvent =
  | { kind: 'user'; text: string }
  | { kind: 'tool'; name: string; args: string; ms: number }
  | { kind: 'result'; text: string }
  | { kind: 'answer'; text: string };

export interface WorkLink {
  label: string;
  url: string;
  internal?: boolean;
  private?: boolean;
}

export interface WorkDetail {
  why: string;
  solution: string;
  replay?: { title: string; events: ReplayEvent[] };
  decisions: { title: string; body: string }[];
  tradeoffs: string;
  relatedPosts: string[];
  links: WorkLink[];
  sourceRefs: string[];
  repoNote?: string;
}

/** 与 works.ts 中的 WorkSummary 通过 slug 合并。 */
export const workDetails: Record<string, WorkDetail> = {
  "contract-agent": {
    "why": "某国企的合同「三单比对」长期靠人工逐条核对，量大、漏判风险高。合同判定是高风险场景：大模型可以负责抽取与语义对齐，但「判定」一步不能交给概率——否则审计问「为什么判 BLOCK」时，只能回答「模型觉得」。",
    "solution": "三层架构：Dify 工作流负责字段抽取，语义层负责合同/招标/中标三方对齐，纯 Java 规则引擎产出四级判定（OK / WARN / BLOCK / MISSING）。判定与解释分离：OpenAI 流式对话只回答「为什么」，不改判定表。低置信度字段不进判定链，转人工复核；SSE 推送长任务进度，报告版本化保留审计链。",
    "replay": {
      "title": "一次「三单比对」的运行回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "上传《设备采购合同.docx》，指定比对基准：招标文件 + 中标通知书"
        },
        {
          "kind": "tool",
          "name": "extract_fields",
          "args": "Dify 抽取 · 匹配合同模板 → 结构化字段",
          "ms": 4200
        },
        {
          "kind": "result",
          "text": "抽取 42 个字段；2 个置信度低于阈值，自动转人工复核"
        },
        {
          "kind": "tool",
          "name": "align_semantics",
          "args": "语义对齐：合同字段 ↔ 招标条款 ↔ 中标条款",
          "ms": 2600
        },
        {
          "kind": "tool",
          "name": "rule_engine",
          "args": "纯 Java 规则引擎 · 模式=金额与期限一致性",
          "ms": 180
        },
        {
          "kind": "result",
          "text": "BLOCK ×1（付款期限冲突） · WARN ×2 · OK ×39"
        },
        {
          "kind": "answer",
          "text": "生成判定报告 v1，附 BLOCK 条款原文定位；可追问「为什么这条是 BLOCK」，解释走流式对话，判定不变。"
        }
      ]
    },
    "decisions": [
      {
        "title": "判定层为什么坚决不用大模型",
        "body": "抽取和语义对齐用 Dify，OK/WARN/BLOCK 由纯 Java 规则引擎产出。审计问「为什么判 BLOCK」时，答案是一条规则加一个字段值，而不是「模型觉得」。确定性是这份报告能被采信的资格。"
      },
      {
        "title": "低置信度字段的去向",
        "body": "抽取置信度低于阈值的字段不进判定引擎，标记转人工复核。错误的「OK」比缺失更危险。"
      },
      {
        "title": "判定与解释分离",
        "body": "OpenAI 流式对话只回答「为什么」，不改动判定结果。对话被注入或被诱导，最多得到一段错误解释，判定表纹丝不动。"
      },
      {
        "title": "报告版本化 + 多轮追问",
        "body": "每轮预审生成新版本，旧版本不覆盖。法务的真实工作流是反复改合同再审，版本链就是审计线索，SSE 让长任务可等待。"
      }
    ],
    "tradeoffs": "没做：自动改合同建议条款（判定归判定，代笔归法务）；没做多模型路由（单一抽取模型 + 阈值兜底已够，路由引入的不确定性大于收益）；没把规则引擎做成可视化拖拽（模板 6 类封顶，代码即配置更好审）。",
    "relatedPosts": [
      "contract-preaudit-agent"
    ],
    "links": [],
    "sourceRefs": [
      "简历 PDF",
      "jzsy-ai/AGENTS.md",
      "contract_pre_agent/CODE_WIKI.md",
      "合同预审报告 mockup"
    ],
    "repoNote": "客户项目，私有仓库；可面试时演示流程"
  },
  "lite-mamba": {
    "why": "医学影像分割的论文很多，但「模型小了 84%，精度掉了多少、快了多少」这类问题只能靠自己跑对照实验回答。做完模型后发现结果对比、切片浏览、报告导出散在脚本里，于是把整条链路包成可视化系统。",
    "solution": "在 A800 80GB HPC 集群（Slurm + Apptainer）训练 Lite-Mamba w=0.75，记录 16 组对照实验的参数量、FLOPs、Dice、HD95。平台用 FastAPI + Vue3 + ECharts：E001–E016 指标对比、三视图逐切片浏览、GT 叠加、.nii.gz 在线推理、CSV / LaTeX / Markdown / PDF 四类报告导出，Docker Compose + Nginx 一键部署。",
    "replay": {
      "title": "一次在线推理的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "上传 case_0412.nii.gz，选择 checkpoint：E009"
        },
        {
          "kind": "tool",
          "name": "preprocess",
          "args": "4 模态配准检查 → 重采样 → 归一化",
          "ms": 3100
        },
        {
          "kind": "tool",
          "name": "infer",
          "args": "Lite-Mamba E009 · 3D 滑窗推理（GPU）",
          "ms": 2400
        },
        {
          "kind": "result",
          "text": "分割完成：增强肿瘤 / 瘤周水肿 / 坏死；前背景占比已校验"
        },
        {
          "kind": "answer",
          "text": "轴位 / 冠状 / 矢状三视图渲染完毕，可拖动切片；指标与可视化报告可四类格式一键导出。"
        }
      ]
    },
    "decisions": [
      {
        "title": "先在集群把账算清，再谈「轻量」",
        "body": "16 组对照实验各自记录配置与指标。「轻量」的说法全部由参数量、FLOPs、Dice、HD95 四个数字背书；HD95 反优于基线这件事只有对照实验说得出。"
      },
      {
        "title": "平台的第一用户是几周后的自己",
        "body": "E001–E016 指标对比页不是给别人看的演示，是自己回看实验时真的要用。对比维度、切片联动、导出格式全按「重跑实验时希望有什么」设计。"
      },
      {
        "title": "在线推理走 FastAPI 而不是 Jupyter",
        "body": "上传即推理、结果即报告。可分享性来自部署形态：一台机器 Docker + Nginx 起来，合作者打开浏览器就能用。"
      }
    ],
    "tradeoffs": "没做：分布式训练（单卡任务规模够，复杂度不值得）；没做用户体系与权限（校内协作场景，反而拖慢使用）；没追最新 SOTA（目标是「轻量且够用」，不是榜单名次）。",
    "relatedPosts": [
      "cnn-ct-segmentation",
      "gradcam-interpretability"
    ],
    "links": [
      {
        "label": "GitHub · Lite-Mamba-Visualization",
        "url": "https://github.com/beishengI/Lite-Mamba-Visualization"
      }
    ],
    "sourceRefs": [
      "简历 PDF",
      "Lite_Mamba/可视化系统/README.md",
      "results_v2.md",
      "vis_png 三联图"
    ]
  },
  "qwen3-inference": {
    "why": "模型跑通 notebook 和「别人能稳定调用」之间隔着整个工程：显存、流式、遥测、长稳。这个项目就是把 Qwen3-VL-32B 从「我能跑」推到「服务在跑」，并且把性能瓶颈定位做成基础设施而不是玄学。",
    "solution": "单卡 A800 80GB 以 bfloat16 部署 Qwen3-VL-32B 与 BGE-M3，FastAPI 封装 OpenAI 兼容 API，TextIteratorStreamer 实现逐 token SSE。自研 PerformanceMonitor 逐请求记录时延 / token / GPU 利用率 / 显存并落盘 JSONL；tmux 会话 + SSH 反向隧道 + 自愈脚本保障长稳；在 H800 与昇腾 910B 上完成量化与加速适配。",
    "replay": {
      "title": "一次流式请求的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "POST /v1/chat/completions · stream=true · 「解读这张 CT 报告单」"
        },
        {
          "kind": "tool",
          "name": "route",
          "args": "OpenAI 兼容入口 → 32B 单卡实例（队列深度 0）",
          "ms": 4
        },
        {
          "kind": "tool",
          "name": "generate",
          "args": "TextIteratorStreamer · bfloat16",
          "ms": 412
        },
        {
          "kind": "result",
          "text": "TTFT 412ms；吞吐与显存曲线已由 PerformanceMonitor 落盘 JSONL"
        },
        {
          "kind": "answer",
          "text": "SSE 逐 token 推送中……首个 token 在 0.4s 内到达，长答案不空转等待。"
        }
      ]
    },
    "decisions": [
      {
        "title": "遥测先行：先有账本，再谈优化",
        "body": "逐请求记录时延 / token 数 / GPU 利用率 / 显存，落盘 JSONL。首字时延和吞吐的瓶颈定位全部对着账本做，而不是改一版参数赌一把。"
      },
      {
        "title": "OpenAI 兼容接口是取舍",
        "body": "自定义协议能少一层转换，但兼容意味着客户端零改造：测试脚本、SDK、下游应用直接可用。接口层让渡一点「最优」，换生态「即插即用」。"
      },
      {
        "title": "长稳运行靠会话编排，不靠运气",
        "body": "tmux + SSH 反向隧道 + 自愈脚本：进程死了自动拉起，隧道断了自动重连。租卡环境里，宿主机和网络的故障率高于代码故障率。"
      },
      {
        "title": "异构硬件都跑一遍",
        "body": "同一模型在 H800 与昇腾 910B 上分别做量化与加速适配。国产卡生态不平整，只有亲手跑过才知道量化方案在哪层掉精度。"
      }
    ],
    "tradeoffs": "没做：多租户与计费（单模型服务，加租户只会掩盖性能数据）；没上 vLLM 重写（目标是吃透请求链路与瓶颈，FastAPI + Streaming 够诚实；吞吐真上量再换引擎不迟）；没做模型评测榜单（评测归评测，这是服务化项目）。",
    "relatedPosts": [
      "deploy-fastapi",
      "rag-clinical-qa"
    ],
    "links": [],
    "sourceRefs": [
      "简历 PDF",
      "4C/llm_service.py",
      "4C/monitor_utils.py",
      "qwen3-VL-32B.txt"
    ],
    "repoNote": "部署脚本与代码可面试演示；完整日志待复核后公开"
  },
  "mes-system": {
    "why": "重庆超力电器渝北工厂的电动压缩机总成要按 SN 追溯：两条装配线加磨合线、18 个工位、19 道工序，报工、检验、入库、出货共用同一个实物码。原平台承担过流程，但追溯、质量与仓储各自记账，链断在哪里、哪批漏采，没人能自证。验收时只问一件事：任意一个 SN 能不能答出它经过哪台设备、哪批物料、哪次检验。",
    "solution": "在 JeeLowCode 低代码平台二开：67 项功能分 10 组（平台底座 / 基础数据 / 计划工单 / 生产执行 / 质量 / 仓储 / 追溯 / 设备与 PLC / 看板报表 / 集成运维）。主链路：建单 → 审核 → 下发 → 开工门控 → 领料投料 → PLC 采集 → 末道扫 SN 报工 → 成品检 → 入库 → 出货。报工只走末道扫 SN，1 SN = 1 件、客户码必填；追溯以 mes_trace_event 的事件边串起 SN 主码、客户码、采集码，支持按工单 / SN / 工序 / 壳体码正反向查询。PLC 数据先落 mes_equipment_trace，再由 10 秒同步任务桥接成追溯事件，采集断流不回滚追溯、可重放。质量侧 IQC / FQC 项级抽样、不合格走 BPM 评审与五路处置；仓储落 5 仓 15 位；看板与工序合格率周报读同一套账。",
    "replay": {
      "title": "一次 SN 追溯查询的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "在追溯中心选「按工序追溯」，工序=后壳体螺钉紧固，时间窗=当班"
        },
        {
          "kind": "tool",
          "name": "trace_query",
          "args": "按工序查 mes_trace_event，命中 300 条（达上限）",
          "ms": 240
        },
        {
          "kind": "tool",
          "name": "expand_sn",
          "args": "展开单个 SN：工单 / 工位 / 设备 / 检验 / 投料批次",
          "ms": 90
        },
        {
          "kind": "result",
          "text": "正反向给出物料批 → 工单 → 投料 → 执行 → 检验 → 成品批 → 入库 → 出货"
        },
        {
          "kind": "answer",
          "text": "事件边只增不改；采集码与客户码作为同一台设备的旁路入口，链上的每个节点都能回到原始记录。"
        }
      ]
    },
    "decisions": [
      {
        "title": "低代码只管展示，账本留在 Java",
        "body": "字段、列表、按钮交给元数据表单，改配置不重启；状态机与数量账在 Java 业务层，改动必须发版。谁来记账不能含糊：低代码安静地把配置丢掉时，账不能跟着丢。"
      },
      {
        "title": "采集与追溯解耦",
        "body": "PLC 数据先落 mes_equipment_trace，再由独立同步任务桥接成 mes_trace_event。采集入库失败不回滚追溯边，追溯可重放；代价是追溯存在 10 秒级延迟，换来的是断流时链不脏。"
      },
      {
        "title": "工单级，不是工序级",
        "body": "整单一条末道任务，单据量降一个量级，领料、报工、超领都按整单对账。代价是工序级排产至今 0 行：现场不需要，就没为它增加复杂度。"
      },
      {
        "title": "参数进配置表，幂等靠唯一键",
        "body": "口径放 infra_config（60 秒缓存）而不是 yaml，可灰度可回退，不用发版；没有 MQ 和分布式锁，重复调用靠 (tenant_id, request_id) 唯一键兜底。"
      }
    ],
    "tradeoffs": "载具级防混装上线 19 天后整体下线（现场按批次追溯），保留表与服务只为兼容历史数据；工序级排产没有使用记录；客户侧的良率、人力收益没有可核数据，对外只给运行量；发布仍是手工构建 + 脚本回滚，没有 CI。",
    "relatedPosts": [
      "mes-lowcode-demand-archaeology",
      "hospital-ai-requirements"
    ],
    "links": [],
    "sourceRefs": [
      "MES功能清单与逐项说明-20261110.md",
      "MES-全流程与PLC-SN追溯方案-20261028.md",
      "MES数据库表治理梳理报告-20261125.md",
      "MES-工单简化与物联网追溯-交付与验证报告.md",
      "trace_result.png（裁剪 + 马赛克）"
    ],
    "repoNote": "客户项目，私有仓库；截图已裁剪平台标识并脱敏序列号"
  },
  "taxi-platform": {
    "why": "老旧 PHP Webman + Vue2 单体要重构，数据库 92 张业务表、6.9 万条数据、5.1G 附件，且没有可靠备份（RPO≈60 天）。迁移不是「导数据」：脏数据、重复数据、附件、权限、报表口径都要在切换前算清楚。",
    "solution": "迁到 Spring Boot 3 + Vue3 低代码平台；设计「水位增量 + 主键/时间戳兜底 + 幂等清洗 + 三重对账」迁移管道，治理脏数据 1,416 行与重复数据 62,804 行；交付 96 套业务表单、219 条 JS 增强、23 个自定义页面、150 个迁移脚本；准备 5 / 30 / 60 分钟三级回滚预案。",
    "replay": {
      "title": "一次迁移对账的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "启动迁移批次：92 张表 + 5.1G 附件 + 150 个脚本"
        },
        {
          "kind": "tool",
          "name": "watermark_extract",
          "args": "水位增量 + 主键/时间戳兜底",
          "ms": 1200
        },
        {
          "kind": "tool",
          "name": "idempotent_clean",
          "args": "幂等清洗：1,416 行脏数据 / 62,804 行重复",
          "ms": 900
        },
        {
          "kind": "tool",
          "name": "reconcile",
          "args": "三重对账：行数 / 主键 / 业务口径",
          "ms": 700
        },
        {
          "kind": "result",
          "text": "88 张表 src_only=0；附件校验通过；切换后性能指标达标"
        },
        {
          "kind": "answer",
          "text": "三级回滚预案待命；生产切换完成，数据零丢失。"
        }
      ]
    },
    "decisions": [
      {
        "title": "对账先于切换",
        "body": "迁移的验收不是「脚本跑完」，而是 88 张表 src_only=0、行数/主键/业务口径三重对账通过。对账不过，宁可延迟切换。"
      },
      {
        "title": "脏数据在管道里治理，不靠事后补",
        "body": "1,416 行脏数据与 62,804 行重复数据在同步通道内置清洗规则，防止复发；迁移不是一次性搬箱子。"
      },
      {
        "title": "三级回滚预案",
        "body": "5 / 30 / 60 分钟三档回滚，按故障影响面选择。能回滚，才敢在真实业务上切换。"
      }
    ],
    "tradeoffs": "没做：微服务拆分（业务体量单体足够，拆分运维成本大于故障隔离收益）；没做自研报表引擎（平台原生 SQL 报表已覆盖场景）。",
    "relatedPosts": [
      "jiayu-lowcode-migration"
    ],
    "links": [],
    "sourceRefs": [
      "简历 PDF",
      "jiayu/README.md",
      "jiayu/docs/images 架构 SVG",
      "git log"
    ],
    "repoNote": "客户项目，私有仓库；截图与业务数据需客户授权"
  },
  "unionplore": {
    "why": "在线教育平台不只需要课程表：课件树、Markdown 预览、实时弹幕、Gitea 仓库与权限，都是「教学」这件事的一部分。选择若依二开是为了把权限/代码生成这些底座留给框架，把精力放在业务差异上。",
    "solution": "基于 RuoYi-Vue 3.9 深度二开：课程/课件/博客模块、Netty WebSocket 实时弹幕 + HTTP 持久化、Gitea 组织/仓库/用户/权限同步、跨表学生聚合视图；前端 Vue3 + Vite + Element Plus/EleAdminPlus，后端 Spring Boot + MyBatis Plus + Redis + Quartz + Undertow。",
    "replay": {
      "title": "一次「上课 + 弹幕」的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "学生进入课件页，播放视频并发送一条弹幕"
        },
        {
          "kind": "tool",
          "name": "course_tree",
          "args": "课程 → 课件树 → Markdown / 视频预览",
          "ms": 80
        },
        {
          "kind": "tool",
          "name": "websocket_push",
          "args": "Netty WebSocket :8088 广播弹幕",
          "ms": 12
        },
        {
          "kind": "result",
          "text": "弹幕实时上屏；HTTP 接口持久化，刷新后仍在"
        },
        {
          "kind": "answer",
          "text": "Gitea 权限与课程/学生聚合在后台同步；课件与代码仓库共用同一套身份。"
        }
      ]
    },
    "decisions": [
      {
        "title": "底座交给若依，差异自己做",
        "body": "权限、菜单、代码生成器用框架现成的；课程/课件、弹幕、Gitea 集成这些真正差异化的部分自己写。二开不是改框架，是在框架边界上长业务。"
      },
      {
        "title": "弹幕用 Netty，不用轮询",
        "body": "实时推送走独立 WebSocket（:8088），持久化走 HTTP REST。实时与存储解耦，刷新后弹幕仍在。"
      },
      {
        "title": "Gitea 不是外链，是身份的一部分",
        "body": "把组织/仓库/用户/权限同步进平台，课程与代码仓库共用同一套身份，避免「教学平台一套账号、代码托管另一套」。"
      }
    ],
    "tradeoffs": "用户量、并发与性能指标暂无公开数据；团队分工与奖项年份待确认；Gitea 等配置不公开。",
    "relatedPosts": [],
    "links": [],
    "sourceRefs": [
      "简历 PDF",
      "4C/Code-Wiki/*.md",
      "4C/uni-webtech-master/pom.xml",
      "4C/uni-webtech-ui-master/package.json"
    ],
    "repoNote": "参赛作品；团队分工与公开范围待确认"
  },
  "scp-rpa": {
    "why": "某能源国企的 SCP 系统是 Windows C/S 架构，需要 4 个权限互斥的账号分别取数再人工拼接。环境要求数据不出域、账号绑定不同真实 IP、登录行为受监控，合规尚未报批。GUI Agent 在桌面场景的成功率只有 12–20%，而企业要求 99%+——所以不能让大模型直接点 UI。",
    "solution": "RPA 只做执行（Python + UIA/OCR 降级），Dify 只做总控（只决策、不碰 UI），人只做登录。4 账号绑定 4 台现役办公机串行执行；Collector 固定四方法（can_handle / total_rows / extract_chunk / verify）；冲突两边留、绝不静默合并；出数前过 oracle 硬判据（合计/行数/抽样 + 勾稽）；审计四要素 + SHA-256 哈希链；断点续采与 G-1/G-2 闸门。Phase 1 只用合成数据。",
    "replay": {
      "title": "一次四账号取数的回放（预录示意）",
      "events": [
        {
          "kind": "user",
          "text": "触发一次四账号取数：今日供应链汇总"
        },
        {
          "kind": "tool",
          "name": "plan",
          "args": "Dify 总控：账号-机器映射 / 切片计划（只决策）",
          "ms": 300
        },
        {
          "kind": "tool",
          "name": "collect_chunk",
          "args": "RPA 串行采集：4 账号 × 5 切片（人工登录一次）",
          "ms": 18000
        },
        {
          "kind": "tool",
          "name": "merge",
          "args": "冲突两边留 + 来源血缘列",
          "ms": 120
        },
        {
          "kind": "tool",
          "name": "oracle_check",
          "args": "合计 / 行数 / 抽样 + 勾稽",
          "ms": 200
        },
        {
          "kind": "result",
          "text": "汇总表生成；审计四要素与哈希链写入；失败切片可断点续采"
        },
        {
          "kind": "answer",
          "text": "Phase 1 只跑合成数据；真实数据接入需先过 G-1 授权闸门。"
        }
      ]
    },
    "decisions": [
      {
        "title": "Dify 只做总控，不碰 UI",
        "body": "GUI Agent 在桌面场景的成功率撑不起企业要求。让 RPA 负责执行、Dify 负责决策，是对「可靠性」的诚实分工。"
      },
      {
        "title": "冲突两边留",
        "body": "跨账号取数一定有口径冲突。静默合并会制造看不见的错误；两边留 + 来源血缘列，让人做最终判断。"
      },
      {
        "title": "审计不可关停",
        "body": "操作四要素 + SHA-256 哈希链，技术性防篡改。无审计的自动化取数在合规上不可辩护。"
      }
    ],
    "tradeoffs": "没做：真实 Oracle 直连（需 G-1 授权）；同机并行多实例/VM 桥接（触发风控与 NAC 识别）；把 Dify 当 GUI Agent（可靠性不达标）。Phase 1 不做生产指标承诺。",
    "relatedPosts": [],
    "links": [],
    "sourceRefs": [
      "RPA+Dify/CODEBUDDY.md",
      "SCP取数_MVP可行性方案汇报.md",
      "SCP 技术架构 SVG",
      "requirements.txt"
    ],
    "repoNote": "客户场景；仅公开架构与方法，不公开数据与真实界面"
  },
  "llm-wiki": {
    "why": "读完一篇 Agent 文章三周后基本会忘，但画过一张图、写过一篇把它和别的知识连起来的笔记就不会。这个知识库是我自己的记忆系统：每篇文档单一真相来源，互链优先，索引即导航。",
    "solution": "40 篇 Markdown 按五层组织（知识层 33 篇 + FDE 作战分册 7 篇），构建期用 import.meta.glob 懒加载，文档间相对链接自动改写为站内路由；React + Vite + TypeScript 实现阅读、目录、搜索、标签、归档与本地管理；本次重做把 20 套主题收束为一套「读片报告」设计系统，视觉不再靠换肤。",
    "decisions": [
      {
        "title": "单一真相来源 + 互链",
        "body": "一个概念只在一篇文档里定义，别处一律相对链接引用，构建期自动改写。把软件工程里的 DRY 搬进笔记。"
      },
      {
        "title": "文档与代码同源",
        "body": "40 篇 .md 就在仓库里，正文懒加载。在网页读，也在 GitHub 读，两者是同一份文件，不存在「导出版」漂移。"
      },
      {
        "title": "设计系统代替换肤",
        "body": "上一版用 20 套布局预设做主题演示，辨识度被稀释。这次收束为一套纸本报告系统：令牌、组件、页面共享同一套语义。"
      }
    ],
    "tradeoffs": "没做：全文搜索引擎（40 篇规模下，一份好索引 > 一个搜索引擎）；没做评论式协作编辑（个人知识系统，共识在写作时完成）；没上 SSR/SSG（SPA + 客户端 SEO 注入对纯内容小站够用）。",
    "relatedPosts": [],
    "links": [
      {
        "label": "站内知识库",
        "url": "/wiki",
        "internal": true
      }
    ],
    "sourceRefs": [
      "src/content/wiki/index.ts",
      "src/data/posts.ts",
      "本站实现"
    ]
  }
};
