const i=`# LLM Wiki 知识库 — 总索引与阅读指南\r
\r
> 本目录下的 LLM 知识库集合,覆盖 Agent 构建与使用中的**理论、上下文、记忆、技能、安全、可观测、工具选型、开发流程、质量保障、检索、协作编排、工程全景、评测、协同进化、国产工具链、经济性**十六大核心领域。本索引用于:\r
> 1. **Agent 阅读导航**:让 Agent 按主题快速定位所需知识;\r
> 2. **知识共享**:给人(团队协作)与机器(Agent 学习)提供统一入口;\r
> 3. **框架生成**:作为 Agent 生成新框架时的知识地图;\r
> 4. **执行计划**:指引下一步知识扩展方向(§6)。\r
>\r
> 版本:v8.2 ｜ 知识资料截至 2026-08（新增篇目截至 2026-12） ｜ 索引结构更新 2026-12-14\r
\r
---\r
\r
## 1. 文档地图(知识层共 33 篇 + 作战层 FDE 分册)\r
\r
> 作战层（本期新增，独立于知识层 33 篇计数）：\r
>\r
> | 文档 | 用途 | 状态 |\r
> |---|---|---|\r
> | [FDE_Troubleshooting_Tree_Wiki.md](FDE_Troubleshooting_Tree_Wiki.md) | 客户现场排障：11 节点 + 9 叶子 + 5 分钟快筛 | v1.0（2026-12-14） |\r
> | [FDE_Scenario_Cards_Wiki.md](FDE_Scenario_Cards_Wiki.md) | 8 张高频场景卡，12 字段统一格式 | v1.0（2026-12-14） |\r
> | [FDE_Role_Competency_Wiki.md](FDE_Role_Competency_Wiki.md) | FDE 职业定义、五阶段工作流、L1-L3 能力地图 | v1.0（2026-12-14） |\r
> | [FDE_SOP_Library_Wiki.md](FDE_SOP_Library_Wiki.md) | POC / 上线 / 验收 / 交接四套 SOP，逐步判定与产物 | v1.0（2026-12-14） |\r
> | [FDE_Case_Asset_Library_Wiki.md](FDE_Case_Asset_Library_Wiki.md) | 案例沉淀库：5 条公开案例 + 10 个自有案例空位 | v1.0（2026-12-14） |\r
> | [FDE_Delivery_Templates_Wiki.md](FDE_Delivery_Templates_Wiki.md) | 12 个交付模板 + 4 套检查清单 | v1.0（2026-12-14） |\r
> | [FDE_Metrics_Glossary_Wiki.md](FDE_Metrics_Glossary_Wiki.md) | 四组指标口径、阈值规则与误用警告 | v1.0（2026-12-14） |\r
>\r
> 其余 FDE 分册规划见 [PLAN_Knowledge_Update_FDE_2026-12-14.md](PLAN_Knowledge_Update_FDE_2026-12-14.md) §5；扩展顺序见 [ROADMAP_Knowledge_Expansion_2026-12-14.md](ROADMAP_Knowledge_Expansion_2026-12-14.md)。\r
\r
### 理论层(理解 Agent 为什么这样运转)\r
\r
| 文档 | 主题 | 核心问题 | 读者 |\r
|---|---|---|---|\r
| [Agent_Architecture_Wiki.md](Agent_Architecture_Wiki.md) | **Agent 核心架构** | Agent 由什么构成、如何运转?ReAct/Agent Loop/workflow/ETCLOVG | Agent / 开发者 |\r
| [Agent_Harness_Engineering_Wiki.md](Agent_Harness_Engineering_Wiki.md) | **Agent Harness 详解** | 怎么让 Agent 可靠干活?ETCLOVG 七层 + Harness 自动合成 | Agent / 开发者 |\r
| [Harness_Model_CoEvolution_Wiki.md](Harness_Model_CoEvolution_Wiki.md) | **Harness×模型协同进化** | harness 与模型如何互相塑造?"模型吃 harness"之争 | Agent / 研究者 |\r
| [Context_Engineering_Wiki.md](Context_Engineering_Wiki.md) | **上下文工程** 系统化框架 | 怎么系统性地管好上下文? | Agent / 开发者 |\r
| [Context_Rot_Wiki.md](Context_Rot_Wiki.md) | **上下文腐烂** 深入讲解 | 上下文为什么越用越烂?如何测量、防御? | Agent / 开发者 / RAG 工程师 |\r
| [Agent_Memory_Wiki.md](Agent_Memory_Wiki.md) | **Agent 记忆系统** 深度解析 | 记忆怎么分层、怎么选框架? | Agent / 开发者 |\r
| [Memory_Engineering_Wiki.md](Memory_Engineering_Wiki.md) | **记忆系统工程化** | 记忆生产级怎么做?冲突/编辑/评估/防坑 | Agent / 开发者 |\r
| [Memory_Security_Wiki.md](Memory_Security_Wiki.md) | **记忆安全与对抗** | 记忆投毒/提取攻击怎么防? | 安全工程师 / 开发者 |\r
| [Prompt_Engineering_Wiki.md](Prompt_Engineering_Wiki.md) | **Prompt Engineering** 方法论 | 怎么对模型说话?CoT/ToT/官方方法/程序化优化 | Agent / 开发者 |\r
| [Agent_Observability_Security_Wiki.md](Agent_Observability_Security_Wiki.md) | **可观测性与安全治理** | 怎么"看得见"与"管得住"Agent?三支柱 + OWASP 全谱 | 开发者 / 安全工程师 |\r
\r
### 选型与工具层(用什么工具干活)\r
\r
| 文档 | 主题 | 核心问题 | 读者 |\r
|---|---|---|---|\r
| [Agent_Tools_Selection_Wiki.md](Agent_Tools_Selection_Wiki.md) | **Agent 工具生态与选型** | Claude Code/Codex/Hermes/OpenClaw/Cursor 怎么选?怎么配合? | 所有人 |\r
| [Domestic_Toolchain_Wiki.md](Domestic_Toolchain_Wiki.md) | **国产工具链对比分析** | TRAE/Kimi Code/DeepSeek Harness/通义灵码 怎么选?与国外差距在哪? | 所有人 |\r
\r
### 流程方法论层(怎么把活干好)\r
\r
| 文档 | 主题 | 核心问题 | 读者 |\r
|---|---|---|---|\r
| [Vibe_Coding_Methodology_Wiki.md](Vibe_Coding_Methodology_Wiki.md) | **Vibe Coding 防屎山方法论** | 如何避免 AI 写出屎山?文档优先/审问/五阶段 | 开发者 |\r
| [Research_Agent_Workflow_Wiki.md](Research_Agent_Workflow_Wiki.md) | **科研 Agent 工作流** | 科研项目如何用 Agent 从 0 到 1? | 科研人员 |\r
| [AI_Coding_Quality_Gate_Wiki.md](AI_Coding_Quality_Gate_Wiki.md) | **AI 编码质量防线** | 如何让 AI 用证据证明"做完了"? | 开发者 |\r
| [RAG_Practice_Wiki.md](RAG_Practice_Wiki.md) | **RAG 实战全链路** | RAG 系统怎么从数据到评估完整落地? | RAG 工程师 / 开发者 |\r
| [Agentic_RAG_Wiki.md](Agentic_RAG_Wiki.md) | **Agentic RAG 深入实战** | LLM 自主检索怎么做?模式/框架/护栏 | RAG 工程师 / 开发者 |\r
| [Graph_RAG_Deep_Dive_Wiki.md](Graph_RAG_Deep_Dive_Wiki.md) | **Graph RAG 深入实战** | 何时用 Graph RAG?怎么落地?成本如何? | RAG 工程师 / 开发者 |\r
| [Multi_Agent_Design_Wiki.md](Multi_Agent_Design_Wiki.md) | **多智能体协作设计** | 多 agent 怎么协作?模式/框架/成本与风险 | Agent / 开发者 |\r
| [Multi_Agent_Protocol_Wiki.md](Multi_Agent_Protocol_Wiki.md) | **多智能体通信协议** | MCP/A2A/Handoffs 怎么选?怎么实现? | Agent / 开发者 |\r
| [Multi_Agent_Security_Wiki.md](Multi_Agent_Security_Wiki.md) | **多智能体安全与滥用** | 注入传播/流氓代理/级联失败怎么防? | 安全工程师 / Agent |\r
| [Multi_Agent_Evaluation_Wiki.md](Multi_Agent_Evaluation_Wiki.md) | **多智能体评测与基准** | 多 agent 系统怎么测?基准怎么选?方法学批判 | Agent / 开发者 |\r
| [Agent_Benchmarks_Wiki.md](Agent_Benchmarks_Wiki.md) | **评测基准盘点** | 有哪些评测基准、各测什么、怎么选、怎么防被分数骗? | Agent / 开发者 / 团队 |\r
| [Eval_Infrastructure_Wiki.md](Eval_Infrastructure_Wiki.md) | **评估基础设施搭建** | 怎么建自己的评估体系?Golden Set/Judge/门禁 | 开发者 / 团队 |\r
| [Prompt_Optimization_Practice_Wiki.md](Prompt_Optimization_Practice_Wiki.md) | **Prompt 自动优化实战** | DSPy 怎么落地?何时程序化 vs 手工? | Agent / 开发者 |\r
| [Domain_Deployment_Wiki.md](Domain_Deployment_Wiki.md) | **领域落地实战** | 金融/法律/医疗怎么落地?合规/溯源/评测 | 行业开发者 |\r
| [Enterprise_Agent_Platform_Wiki.md](Enterprise_Agent_Platform_Wiki.md) | **企业级 Agent 平台** | 从单 Agent 到组织级平台:架构、治理、权限、评测与反馈闭环 | 平台团队 / FDE / 交付经理 |\r
| [Agent_Data_Flywheel_Wiki.md](Agent_Data_Flywheel_Wiki.md) | **Agent 数据飞轮** | 行为日志→数据→评测→训练→上线的闭环工程 | 开发者 / 平台团队 |\r
| [Agent_Fine_Tuning_Wiki.md](Agent_Fine_Tuning_Wiki.md) | **微调与 RL 实战** | SFT / RLHF / RLVR / GRPO：何时微调、数据构造、评测门禁 | 开发者 / 研究者 |\r
| [Agent_Economics_Wiki.md](Agent_Economics_Wiki.md) | **Agent 经济性** | token 成本怎么算、怎么控?成本-精度怎么权衡? | 开发者 / 团队负责人 |\r
| [Hallucination_Governance_Wiki.md](Hallucination_Governance_Wiki.md) | **幻觉治理专题** | 幻觉成因/检测/缓解怎么全谱治理? | Agent / 开发者 / RAG 工程师 |\r
\r
### 文件规范与能力封装层(把知识落盘)\r
\r
| 文档 | 主题 | 核心问题 | 读者 |\r
|---|---|---|---|\r
| [LLM_Wiki.md](LLM_Wiki.md) | **上下文文件** 编写指南 | CLAUDE.md / AGENTS.md 怎么写? | 项目维护者 |\r
| [LLM_Skills_Wiki.md](LLM_Skills_Wiki.md) | **Agent Skills** 完全指南 | Skill 是什么、怎么写、怎么选? | Agent / 开发者 |\r
\r
## 2. 知识主题图谱\r
\r
\`\`\`text\r
                             ┌─────────────────────────────────────┐\r
                             │      Agent 上下文知识体系            │\r
                             └─────────────────────────────────────┘\r
             ┌──────────────────────┬───────────────────┬──────────────────────┐\r
             │                      │                   │                      │\r
         理论层                 选型与工具层          流程方法论层          规范/能力封装层\r
 ┌────────────────┐      ┌──────────────┐     ┌───────────────┐       ┌──────────────┐\r
 │Agent_Architect  │      │ Agent_Tools_  │     │ Vibe_Coding_  │       │  LLM_Wiki    │\r
 │ure_Wiki(引擎)   │      │ Selection_Wiki│     │ Methodology_  │       │ (上下文文件)  │\r
 │Agent_Harness_  │      │ (怎么选)      │     │ Wiki(防屎山)   │       │  LLM_Skills_ │\r
 │Engin_Wiki(干)  │      │ Domestic_Tool-│     │ Research_     │       │  Wiki(Skill) │\r
 │Harness_Model_  │      │ chain_Wiki    │     │ Agent_Workflow│       │              │\r
 │CoEvol_Wiki(进) │      │ (国产选型)    │     │ _Wiki(科研)    │       │              │\r
 │Context_Engin-   │      │              │     │ AI_Coding_    │       │              │\r
 │eering_Wiki(管)  │      │              │     │ Quality_Gate_ │       │              │\r
 │Context_Rot_Wik  │      │              │     │ Wiki(质量)     │       │              │\r
 │i(诊断)          │      │              │     │ RAG_Practice_ │       │              │\r
 │Agent_Memory_    │      │              │     │ Wiki(检索)     │       │              │\r
 │Memory_Engin-    │      │              │     │ Agentic_RAG_  │       │              │\r
 │eering_Wiki(工)  │      │              │     │ Wiki(智能检索) │       │              │\r
 │Memory_Security_ │      │              │     │ Graph_RAG_    │       │              │\r
 │Wiki(安全)       │      │              │     │ Deep_Dive_Wiki│       │              │\r
 │Prompt_Engin-    │      │              │     │ Multi_Agent_  │       │              │\r
 │eering_Wiki(说)  │      │              │     │ Design_Wiki   │       │              │\r
 │Agent_Observab-  │      │              │     │ (协作)         │       │              │\r
 │ility_Wiki(察)   │      │              │     │ Multi_Agent_  │       │              │\r
 │                 │      │              │     │ Protocol_Wiki │       │              │\r
 │                 │      │              │     │ (通信)         │       │              │\r
 │                 │      │              │     │ Multi_Agent_  │       │              │\r
 │                 │      │              │     │ Security_Wiki │       │              │\r
 │                 │      │              │     │ (安全)         │       │              │\r
 │                 │      │              │     │ Multi_Agent_  │       │              │\r
 │                 │      │              │     │ Evaluation_   │       │              │\r
 │                 │      │              │     │ Wiki(评测)     │       │              │\r
 │                 │      │              │     │ Agent_Bench-  │       │              │\r
 │                 │      │              │     │ marks_Wiki    │       │              │\r
 │                 │      │              │     │ (盘点)         │       │              │\r
 │                 │      │              │     │ Eval_Infra-   │       │              │\r
 │                 │      │              │     │ structure_Wiki│       │              │\r
 │                 │      │              │     │ (评估基建)     │       │              │\r
 │                 │      │              │     │ Prompt_Opti-  │       │              │\r
 │                 │      │              │     │ mization_Wiki │       │              │\r
 │                 │      │              │     │ (提示优化)     │       │              │\r
 │                 │      │              │     │ Domain_Depl-  │       │              │\r
 │                 │      │              │     │ oyment_Wiki   │       │              │\r
 │                 │      │              │     │ (领域落地)     │       │              │\r
 │                 │      │              │     │ Agent_Econom- │       │              │\r
 │                 │      │              │     │ ics_Wiki(算账) │       │              │\r
 │                 │      │              │     │ Hallucination_│       │              │\r
 │                 │      │              │     │ Governance_    │       │              │\r
 │                 │      │              │     │ Wiki(幻觉治理)    │       │              │\r
 └────────────────┘      └──────────────┘     └───────────────┘       └──────────────┘\r
\`\`\`\r
\r
**主题关联矩阵**(交叉引用速查):\r
\r
| 需要解决的问题 | 主文档 | 关联文档 |\r
|---|---|---|\r
| 理解 Agent 为什么能动起来 | Agent_Architecture_Wiki | Context_Engineering_Wiki |\r
| 设计生产级 Agent 执行环境 | Agent_Harness_Engineering_Wiki 全文 | Multi_Agent_Design_Wiki、AI_Coding_Quality_Gate_Wiki |\r
| 让 AI 自己设计 harness | Agent_Harness_Engineering_Wiki §15 | Prompt_Engineering_Wiki §4(DSPy/OPRO) |\r
| 模型与 harness 谁吃掉谁 | Harness_Model_CoEvolution_Wiki 全文 | Agent_Harness_Engineering_Wiki §15 |\r
| 会话变长,模型变蠢 | Context_Rot_Wiki §5、§8 | Context_Engineering_Wiki §6 |\r
| 想系统性管理上下文 | Context_Engineering_Wiki 全文 | Context_Rot_Wiki §7 |\r
| 设计记忆系统/选记忆框架 | Agent_Memory_Wiki 全文 | Agent_Architecture_Wiki §8 |\r
| 记忆生产级落地 | Memory_Engineering_Wiki 全文 | Agent_Memory_Wiki §5、Memory_Security_Wiki |\r
| 记忆投毒/提取防御 | Memory_Security_Wiki 全文 | Agent_Memory_Wiki §7 |\r
| 写 system prompt / 推理提示 | Prompt_Engineering_Wiki 全文 | Context_Engineering_Wiki §4 |\r
| DSPy 落地 / 何时程序化优化 | Prompt_Optimization_Practice_Wiki 全文 | Prompt_Engineering_Wiki §4、Harness §15 |\r
| 强监管行业落地 | Domain_Deployment_Wiki 全文 | RAG_Practice、Graph_RAG、Agentic_RAG |\r
| "看得见"Agent 行为 | Agent_Observability_Security_Wiki §2-4 | Agent_Harness_Engineering_Wiki §9(O) |\r
| "管得住"Agent 行为 | Agent_Observability_Security_Wiki §5-7 | Memory_Security_Wiki §5-6 |\r
| 选编码工具/常驻 Agent | Agent_Tools_Selection_Wiki 全文 | Agent_Architecture_Wiki §2 |\r
| 国产工具链选型/信创 | Domestic_Toolchain_Wiki 全文 | Agent_Tools_Selection_Wiki §6 |\r
| 避免 AI 写出屎山 | Vibe_Coding_Methodology_Wiki 全文 | AI_Coding_Quality_Gate_Wiki |\r
| 让 AI 证明"做完了" | AI_Coding_Quality_Gate_Wiki 全文 | Vibe_Coding_Methodology_Wiki §7 |\r
| 科研项目从 0 到 1 | Research_Agent_Workflow_Wiki 全文 | Context_Engineering_Wiki §6.2 |\r
| 搭建/优化 RAG 系统 | RAG_Practice_Wiki 全文 | Context_Rot_Wiki §7.4 |\r
| LLM 自主检索怎么做 | Agentic_RAG_Wiki 全文 | RAG_Practice_Wiki §8、Agent_Architecture_Wiki §3 |\r
| 全局性问题/连接点查询 | Graph_RAG_Deep_Dive_Wiki 全文 | RAG_Practice_Wiki §8 |\r
| 多 agent 协作设计 | Multi_Agent_Design_Wiki 全文 | Agent_Architecture_Wiki §6 |\r
| 多 agent 通信协议选型 | Multi_Agent_Protocol_Wiki 全文 | Multi_Agent_Design_Wiki §4 |\r
| 多 agent 安全防护 | Multi_Agent_Security_Wiki 全文 | Memory_Security_Wiki、Agent_Observability_Security_Wiki §5-7 |\r
| 多 agent 系统怎么测 | Multi_Agent_Evaluation_Wiki 全文 | Multi_Agent_Design_Wiki §3 |\r
| 盘点全领域评测基准/选基准 | Agent_Benchmarks_Wiki 全文 | Multi_Agent_Evaluation_Wiki §2、Eval_Infrastructure_Wiki |\r
| Agent 成本预算/成本优化 | Agent_Economics_Wiki 全文 | Multi_Agent_Design_Wiki §5、Eval_Infrastructure_Wiki |\r
| 写项目上下文文件 | LLM_Wiki 全文 | Context_Rot_Wiki §9.4 |\r
| 把工作流固化复用 | LLM_Skills_Wiki 全文 | Context_Engineering_Wiki §7.2 |\r
| RAG 检索噪声大 | RAG_Practice_Wiki §5-7 | Context_Rot_Wiki §7.4 |\r
| 长时任务 Agent 设计 | Context_Engineering_Wiki §6 | Agent_Architecture_Wiki §4 |\r
| 幻觉成因/检测/缓解全谱 | Hallucination_Governance_Wiki 全文 | Context_Rot_Wiki §7、RAG_Practice_Wiki §5-7、Eval_Infrastructure_Wiki |\r
\r
## 3. 阅读顺序建议\r
\r
### 3.1 面向 Agent 的推荐阅读路径\r
\r
\`\`\`text\r
第一次接触 → LLM_Wiki_INDEX(本文) → Agent_Architecture_Wiki §2-4(引擎)\r
          → Prompt_Engineering_Wiki §2-3(怎么说)→ Context_Engineering_Wiki §3(看什么)\r
          → Context_Rot_Wiki §2、§7(腐烂与防御)→ Agent_Memory_Wiki §2-4(记忆)\r
          → Memory_Security_Wiki §2-6(安全)\r
          → Agent_Harness_Engineering_Wiki §2-3、§15(工程全景与自动合成)\r
          → Agent_Observability_Security_Wiki §2-7(察与管)\r
          → Multi_Agent_Design_Wiki §2-4(协作)→ Multi_Agent_Security_Wiki §2-5(协作安全)\r
          → Agent_Economics_Wiki §2-5(算账)\r
          → Agent_Benchmarks_Wiki §3-11(评测基准盘点)\r
          → Harness_Model_CoEvolution_Wiki §2-4(前沿)\r
          → 按任务主题选读其余文档\r
\`\`\`\r
\r
### 3.2 面向不同任务场景\r
\r
| 场景 | 推荐阅读 |\r
|---|---|\r
| 排查"上下文腐烂"故障 | Context_Rot_Wiki §5 + §9 |\r
| 设计长时任务 Agent | Context_Engineering_Wiki §6 + Context_Rot_Wiki §7 |\r
| 设计生产级 Agent 执行环境 | Agent_Harness_Engineering_Wiki §4-11(七层)+ §16(清单) |\r
| 自动优化 harness | Agent_Harness_Engineering_Wiki §15(Meta-Harness/AutoHarness) |\r
| 判断模型/harness 演进方向 | Harness_Model_CoEvolution_Wiki §6(争议)+ §7(时间线) |\r
| 搭建可观测体系 | Agent_Observability_Security_Wiki §3(平台)+ §4(OTel)+ §9(清单) |\r
| 安全治理落地 | Agent_Observability_Security_Wiki §5-7 + §9(清单) |\r
| 设计记忆系统 | Agent_Memory_Wiki §5(生命周期)+ §9(框架) |\r
| 记忆安全加固 | Memory_Security_Wiki §6(分层防御)+ §8(清单) |\r
| 写 system prompt | Prompt_Engineering_Wiki §3(官方方法)+ §7(模板) |\r
| 选工具(编码/常驻/框架) | Agent_Tools_Selection_Wiki §6(决策框架) |\r
| 国产工具选型/信创合规 | Domestic_Toolchain_Wiki §6(选型建议)+ §9(自查) |\r
| 搭建 RAG 系统 | RAG_Practice_Wiki §3-7(全链路)+ §9(评估) |\r
| LLM 自主检索(Agentic RAG) | Agentic_RAG_Wiki §3(模式)+ §4(框架)+ §8(清单) |\r
| 全局性问题/连接点查询 | Graph_RAG_Deep_Dive_Wiki §3(全流程)+ §9(选型) |\r
| 多 agent 协作设计 | Multi_Agent_Design_Wiki §2(模式)+ §6(最佳实践) |\r
| 多 agent 通信落地 | Multi_Agent_Protocol_Wiki §3-6(协议实现) |\r
| 多 agent 安全加固 | Multi_Agent_Security_Wiki §5(防御体系)+ §9(自查) |\r
| 多 agent 系统评测 | Multi_Agent_Evaluation_Wiki §3(专项基准)+ §6(实践指南) |\r
| 选评测基准/读榜单分数 | Agent_Benchmarks_Wiki §10(横评表)+ §11(选型)+ §13(自查) |\r
| 成本预算与优化 | Agent_Economics_Wiki §4(测算)+ §5(优化)+ §8(自查) |\r
| 新项目初始化上下文文件 | LLM_Wiki §10(模板)+ Vibe_Coding_Methodology_Wiki §3 |\r
| 开发自定义 Skill | LLM_Skills_Wiki §5(最佳实践) |\r
| 科研项目启动 | Research_Agent_Workflow_Wiki §8(从 0 到 1) |\r
| 交付前质量把关 | AI_Coding_Quality_Gate_Wiki §10(检查清单) |\r
| 评估模型/基准 | Agent_Benchmarks_Wiki 全文 + Multi_Agent_Evaluation_Wiki §4 |\r
| 治理幻觉/构建低幻觉系统 | Hallucination_Governance_Wiki §3-5 + §9 + §11 |\r
| 客户说召回低,从哪查 | FDE_Troubleshooting_Tree_Wiki N1-N10、L1-L9（已建 v1.0） |\r
| 客户明天要 POC,我先干什么 | FDE_Scenario_Cards_Wiki SC-POC-01（待建,P0） |\r
| 交付验收与交接怎么做 | FDE_SOP_Library_Wiki（待建,P1）；临时看 AI_Coding_Quality_Gate_Wiki §10 |\r
| 客户问"效果怎么算" | FDE_Metrics_Glossary_Wiki（待建,P2）；临时看 Agent_Benchmarks_Wiki §11 |\r
| 上线前评测门禁怎么设 | Eval_Infrastructure_Wiki §（查目录）+ AI_Coding_Quality_Gate_Wiki §10 |\r
\r
## 4. 使用约定\r
\r
1. **单一真相来源**:各文档不复制彼此内容,只用链接交叉引用;冲突时以一手来源(官方文档/论文)为准。\r
2. **Agent 学习约定**:Agent 在开始涉及"Agent 构建/上下文/记忆/安全/可观测/提示/工具选型/开发流程/质量保障/幻觉治理/RAG/多智能体/harness/评测/协同进化/国产工具链/经济性"的任务前,应阅读本文档确定所需主题,再按 §2 图谱进入对应文档。\r
3. **维护约定**:新增核心知识文档时,同步更新本索引的文档地图与主题图谱;数据(星标、版本、性能)变化时标注调研时间点。\r
4. **知识共享**:任何文档被引用/分享时,附上本索引链接,保证读者能拿到完整的知识体系而不只是单篇。\r
5. **版本语义**:本索引的 \`v7.8\` 是**全库聚合版本**;各篇头部的 \`v1.0\`/\`v1.1\` 是**单篇版本**。二者不一一对应。聚合版本在索引结构或全库批次变更时进位。\r
6. **标签约定**:2026-12-14 起新增文档头部应含 4 维标签 \`domain\` / \`audience\` / \`phase\` / \`type\`;既有文档按维护批次补齐。\r
7. **非知识文档登记**:下列文件与 33 篇知识文档同目录,但**不计入「共 33 篇」**:\`PROMPT_PACK_Knowledge_Update_FDE.md\`(提示词包)、\`AUDIT_Knowledge_2026-12-14.md\`(体检报告)、\`PLAN_Knowledge_Update_FDE_2026-12-14.md\`(规划文档)、\`ROADMAP_Knowledge_Expansion_2026-12-14.md\`(扩展路线图)、\`AUDIT_Accuracy_Sample_2026-12-14.md\`(抽样准确性核查报告)、\`AUDIT_Citation_Ledger.md\`(全库引用核查台账)。它们属于工具与过程记录,不参与知识体系图谱。\r
\r
## 5. 已完成主题(里程碑)\r
\r
| 主题 | 完成版本 | 对应文档 |\r
|---|---|---|\r
| Context Rot 深入讲解 | v1.0(2026-08-10) | Context_Rot_Wiki |\r
| 上下文工程系统化框架 | v1.0(2026-08-10) | Context_Engineering_Wiki |\r
| Agent Skills 完全指南 | 既有 | LLM_Skills_Wiki |\r
| 上下文文件编写指南 | 既有 | LLM_Wiki |\r
| Agent 核心架构 | v1.0(2026-08-10) | Agent_Architecture_Wiki |\r
| Agent 工具生态选型 | v1.0(2026-08-10) | Agent_Tools_Selection_Wiki |\r
| 科研 Agent 工作流 | v1.0(2026-08-10) | Research_Agent_Workflow_Wiki |\r
| Vibe Coding 方法论 | v1.0(2026-08-10) | Vibe_Coding_Methodology_Wiki |\r
| AI 编码质量防线 | v1.0(2026-08-10) | AI_Coding_Quality_Gate_Wiki |\r
| Agent 记忆系统 | v1.0(2026-08-10) | Agent_Memory_Wiki |\r
| RAG 实战全链路 | v1.0(2026-08-10) | RAG_Practice_Wiki |\r
| Agentic RAG 深入实战 | v1.0(2026-08-10) | Agentic_RAG_Wiki |\r
| Prompt Engineering 方法论 | v1.0(2026-08-10) | Prompt_Engineering_Wiki |\r
| 多智能体协作设计 | v1.0(2026-08-10) | Multi_Agent_Design_Wiki |\r
| 记忆安全与对抗 | v1.0(2026-08-10) | Memory_Security_Wiki |\r
| Agent Harness 详解(含自动合成) | v1.0(2026-08-10) | Agent_Harness_Engineering_Wiki |\r
| Graph RAG 深入实战 | v1.0(2026-08-10) | Graph_RAG_Deep_Dive_Wiki |\r
| 多智能体评测与基准 | v1.0(2026-08-10) | Multi_Agent_Evaluation_Wiki |\r
| 多智能体通信协议 | v1.0(2026-08-10) | Multi_Agent_Protocol_Wiki |\r
| 评估基础设施搭建 | v1.0(2026-08-10) | Eval_Infrastructure_Wiki |\r
| Prompt 自动优化实战 | v1.0(2026-08-10) | Prompt_Optimization_Practice_Wiki |\r
| 可观测性与安全治理 | v1.0(2026-08-10) | Agent_Observability_Security_Wiki |\r
| Harness×模型协同进化 | v1.0(2026-08-10) | Harness_Model_CoEvolution_Wiki |\r
| 记忆系统工程化 | v1.0(2026-08-10) | Memory_Engineering_Wiki |\r
| 国产工具链对比分析 | v1.0(2026-08-10) | Domestic_Toolchain_Wiki |\r
| 多智能体安全与滥用 | v1.0(2026-08-10) | Multi_Agent_Security_Wiki |\r
| Agent 经济性 | v1.0(2026-08-10) | Agent_Economics_Wiki |\r
| 评测基准盘点 | v1.0(2026-08-10) | Agent_Benchmarks_Wiki |\r
| 领域落地实战 | v1.0(2026-08-10) | Domain_Deployment_Wiki |\r
| 幻觉治理专题 | v1.0(2026-08-10) | Hallucination_Governance_Wiki |\r
| 企业级 Agent 平台 | v1.0(2026-12-14) | Enterprise_Agent_Platform_Wiki |\r
| Agent 数据飞轮 | v1.0(2026-12-14) | Agent_Data_Flywheel_Wiki |\r
| Agent 微调与 RL | v1.0(2026-12-14) | Agent_Fine_Tuning_Wiki |\r
\r
## 6. 执行计划\r
\r
> 已完成 33 个方向。知识体系当前覆盖 18 大领域（新增平台治理、训练闭环）、33 篇文档；另有 7 篇 FDE 作战分册独立计数。\r
\r
**后续可选扩展方向**(按兴趣与需要触发):\r
\r
| 方向 | 说明与价值 | 建议产出物 |\r
|---|---|---|\r
| 企业级 Agent 平台 | 从单 Agent 到组织级平台的治理/架构演进 | ✅ 已完成 v1.0（2026-12-14）：[Enterprise_Agent_Platform_Wiki.md](Enterprise_Agent_Platform_Wiki.md) |\r
| Agent 数据飞轮 | 行为日志→数据→训练/微调的闭环工程 | ✅ 已完成 v1.0（2026-12-14）：[Agent_Data_Flywheel_Wiki.md](Agent_Data_Flywheel_Wiki.md) |\r
| 模型微调与 RL | 面向 Agent 任务的 SFT/RLHF/RLVR 实战 | ✅ 已完成 v1.0（2026-12-14）：[Agent_Fine_Tuning_Wiki.md](Agent_Fine_Tuning_Wiki.md) |\r
\r
---\r
\r
*本索引由 AI Agent 维护。每次新增/更新知识文档时,请同步更新本文档(文档地图、主题图谱、里程碑与执行计划表),确保知识体系始终可导航、可共享、可执行。*\r
`;export{i as default};
