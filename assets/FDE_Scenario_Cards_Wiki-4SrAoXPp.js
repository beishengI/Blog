const n=`# FDE 作战手册 — 现场场景卡集（8 张）

> 定位：把客户现场最常遇到的 8 类情况做成固定格式的卡片。每张卡 2 分钟读懂，10 分钟能用。
> 标签：\`domain:delivery\` ｜ \`audience:fde-junior,fde-senior\` ｜ \`phase:poc,build,eval,launch,operate,handover\` ｜ \`type:scenario-card\`
> 版本:v1.1 ｜ 资料截至:2026-12 ｜ 来源:本库 Wiki + 一线交付方法论 + Palantir/OpenAI 官方架构资料；阈值一律按 golden set 基线相对判定，见 [FDE_Troubleshooting_Tree_Wiki.md §3](FDE_Troubleshooting_Tree_Wiki.md)
>
> **通用约定**：卡里的耗时是经验区间，没有工单样本支撑，全部标「待确认」。凡涉及数字门槛，写「低于基线／回到基线」，不写死绝对值。

---

## 目录

1. [场景卡总览](#1-场景卡总览)
2. [SC-POC-01 客户明天要 POC](#2-sc-poc-01-客户明天要-poc)
3. [SC-EVAL-02 上线前评测门禁](#3-sc-eval-02-上线前评测门禁)
4. [SC-CTX-03 长任务后半段开始忘规则](#4-sc-ctx-03-长任务后半段开始忘规则)
5. [SC-RAG-04 客户说召回低](#5-sc-rag-04-客户说召回低)
6. [SC-HAL-05 幻觉超标与合规拦截](#6-sc-hal-05-幻觉超标与合规拦截)
7. [SC-MULTI-06 多 Agent 编排落地](#7-sc-multi-06-多-agent-编排落地)
8. [SC-COST-07 成本突然超预算](#8-sc-cost-07-成本突然超预算)
9. [SC-HAND-08 交付验收与交接](#9-sc-hand-08-交付验收与交接)
10. [SC-PLATFORM-09 从单 Agent 升级到企业级平台](#10-sc-platform-09-从单-agent-升级到企业级平台)
11. [卡片维护规则](#11-卡片维护规则)
12. [为 Agent 生成的可执行框架](#12-为-agent-生成的可执行框架)
13. [变更记录](#13-变更记录)

---

## 1. 场景卡总览

| ID | 场景名（客户口语） | 触发信号 | 主责角色 | 关联章节 |
|---|---|---|---|---|
| SC-POC-01 | 「明天给我们看看效果」 | 客户临时要演示；需求还没定；没有真实数据 | FDE + 交付经理 | [AI_Coding_Quality_Gate_Wiki §10](AI_Coding_Quality_Gate_Wiki.md)；[Agent_Tools_Selection_Wiki §6](Agent_Tools_Selection_Wiki.md) |
| SC-EVAL-02 | 「上线前怎么算通过」 | 客户问验收标准；模型换了要回归 | 评测负责人 | [Eval_Infrastructure_Wiki §3、§6](Eval_Infrastructure_Wiki.md) |
| SC-CTX-03 | 「聊久了它就不守规矩了」 | 长任务、多轮后规则失效、重复回答 | FDE | [Context_Rot_Wiki §5、§7、§9](Context_Rot_Wiki.md) |
| SC-RAG-04 | 「答非所问 / 查不到」 | 召回低、答案没依据 | FDE + SRE | [FDE_Troubleshooting_Tree_Wiki N1-N10](FDE_Troubleshooting_Tree_Wiki.md)；[RAG_Practice_Wiki §3-7、§9](RAG_Practice_Wiki.md) |
| SC-HAL-05 | 「它编了一个数字」 | 幻觉投诉、合规要求人工签核 | FDE + 安全工程师 | [Hallucination_Governance_Wiki §3-5、§9](Hallucination_Governance_Wiki.md) |
| SC-MULTI-06 | 「能不能多个 Agent 分工」 | 单 Agent 扛不住，想上多智能体 | 资深 FDE | [Multi_Agent_Design_Wiki §2、§6](Multi_Agent_Design_Wiki.md)；[Multi_Agent_Protocol_Wiki §3-6](Multi_Agent_Protocol_Wiki.md) |
| SC-COST-07 | 「这个月账单怎么翻倍了」 | token 暴涨、重试堆积 | FDE + 交付经理 | [Agent_Economics_Wiki §4、§5、§7](Agent_Economics_Wiki.md) |
| SC-HAND-08 | 「交付完你们就走了？」 | 上线后交接、客户团队接手 | 交付经理 | [AI_Coding_Quality_Gate_Wiki §10](AI_Coding_Quality_Gate_Wiki.md)；[Domain_Deployment_Wiki §6](Domain_Deployment_Wiki.md) |
| SC-PLATFORM-09 | 「以后全公司都要用」 | 多团队重复造轮子；权限口径不一致 | 资深 FDE + 平台团队 | [Enterprise_Agent_Platform_Wiki.md](Enterprise_Agent_Platform_Wiki.md) |

---

## 2. SC-POC-01 客户明天要 POC

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-POC-01 |
| 场景名 | 「明天给我们看看效果」 |
| 触发信号 | ① 客户提出短时间内要看效果 ② 还没确定成功标准 ③ 手头没有客户真实数据 |
| 角色 | FDE（主），交付经理（定范围） |
| 前置条件 | 明确一个业务目标；拿到哪怕 10 条真实问题或样本文档；确认可演示环境；确认数据能否使用及脱敏要求 |
| 动作序列 | 1. 问清一个业务目标（降本/省时/体验/收入四选一），写进一页纸。<br>2. 选**一条**最关键流程，不从全流程下手。<br>3. 用 10-20 条真实样本做临时基线（标注「临时」，不当正式结论）。<br>4. 选最简方案：先试单模型 + 检索，不急着上多 Agent（见 [Anthropic 官方建议](https://www.anthropic.com/engineering/building-effective-agents)）。<br>5. 明确演示中不做什么，写好边界话术。<br>6. 演示后当天给一页纸：目标、样本、结果、未解决的问题。 |
| 判定标准 | **解决**：客户确认值得进入下一阶段，并给出真实数据与评估接口。<br>**部分解决**：演示有效但数据不足，约定补测时间。<br>**升级**：客户目标本身无法用当前能力达成，转产品/研究评估。 |
| 产物 | 一页纸 POC 目标书 + 临时基线表 + 演示边界清单 + 复盘记录 |
| 常见误判 | ① 把演示成功当成项目成功——演示用的是挑选过的样本。<br>② 一上来就做平台化——POC 阶段最贵的是时间，不是代码。 |
| 关联知识 | [AI_Coding_Quality_Gate_Wiki §10](AI_Coding_Quality_Gate_Wiki.md)；[Agent_Tools_Selection_Wiki §6](Agent_Tools_Selection_Wiki.md)；[Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) |
| 耗时参考 | 0.5-1 天准备 + 0.5 天演示（经验值，待确认） |
| 风险与合规 | 客户数据未脱敏不得演示；demo 中的数字必须注明来自临时样本；不得承诺未验证的效果 |

---

## 3. SC-EVAL-02 上线前评测门禁

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-EVAL-02 |
| 场景名 | 「上线前怎么算通过」 |
| 触发信号 | ① 客户问「什么叫好了」 ② 换了模型/提示词要做回归 ③ 上线前需要签核 |
| 角色 | 评测负责人（主），FDE，交付经理（签核） |
| 前置条件 | golden set 已建（至少含问题、参考答案、应命中文档）；评估指标口径已统一；线上日志可采 |
| 动作序列 | 1. 确认 golden set 覆盖高频场景与失败场景，不能只挑容易的。<br>2. 分开测检索侧（hit-rate / MRR / precision）与响应侧（faithfulness / answer relevancy），口径见 [FDE_Troubleshooting_Tree_Wiki §10](FDE_Troubleshooting_Tree_Wiki.md)。<br>3. 用当前版本跑基线，记录时间与配置。<br>4. 改动后跑同一套，比较是否回到基线。<br>5. 定义门禁：哪些指标不得退化、由谁签核。<br>6. 把门禁接入持续回归，不让评测只做一次。 |
| 判定标准 | **解决**：门禁指标与签核人写入上线检查表并通过。<br>**部分解决**：指标齐全但 golden set 覆盖不足，标风险上线。<br>**升级**：关键指标无法测量，以「不可验收」上报，不推荐上线。 |
| 产物 | 基线快照、回归报告、上线门禁表、签核记录 |
| 常见误判 | ① 用一个综合分数代替多指标——出了问题无法定位。<br>② 用公共榜单分数代替客户 golden set——分布不同，分数不可迁移。 |
| 关联知识 | [Eval_Infrastructure_Wiki §3、§6](Eval_Infrastructure_Wiki.md)；[Agent_Benchmarks_Wiki §11、§13](Agent_Benchmarks_Wiki.md) |
| 耗时参考 | 1-3 天（取决于 golden set 规模，经验值，待确认） |
| 风险与合规 | 未设门禁就上线等于无验收；LLM-as-Judge 需抽检校准，不能全信 |

---

## 4. SC-CTX-03 长任务后半段开始忘规则

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-CTX-03 |
| 场景名 | 「聊久了它就不守规矩了」 |
| 触发信号 | ① 对话轮数变多后答案变差 ② 重复问已回答过的问题 ③ 早期约定被忽略 |
| 角色 | FDE（主），算法（配合） |
| 前置条件 | 能拿到当时的上下文快照；知道哪些规则属于"必须常驻" |
| 动作序列 | 1. 复现：用同一段历史重跑，确认问题与长度相关。<br>2. 归类症状：丢失规则 / 混淆新旧规则 / 重复内容占满窗口。<br>3. 按 [Context_Rot_Wiki §5](Context_Rot_Wiki.md) 找加速因素，按 §7 选防御层。<br>4. 把"必须常驻"的规则提到前面并去重；把历史细节移到按需检索。<br>5. 设置压缩点：到一定长度就做结构化摘要（格式见 [Context_Engineering_Wiki §8](Context_Engineering_Wiki.md)）。<br>6. 验证：压缩后能否复现压缩前的关键决策。 |
| 判定标准 | **解决**：同一长任务重跑，规则保持率回到基线且无重复。<br>**部分解决**：改善但未稳定，记录剩余失败模式。<br>**升级**：架构层面无法靠上下文治理解决，转算法评估。 |
| 产物 | 上下文分层清单、压缩前后对照、决策保真检查表 |
| 常见误判 | ① 一上来就换更大上下文窗口——腐烂不只是容量问题。<br>② 把整段历史原文反复塞回提示词——加剧腐烂。 |
| 关联知识 | [Context_Rot_Wiki §5、§7、§9](Context_Rot_Wiki.md)；[Context_Engineering_Wiki §6、§8、§11](Context_Engineering_Wiki.md) |
| 耗时参考 | 0.5-2 天（经验值，待确认） |
| 风险与合规 | 摘要过程不得丢失合规约束；压缩记录须可追溯 |

---

## 5. SC-RAG-04 客户说召回低

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-RAG-04 |
| 场景名 | 「答非所问 / 查不到」 |
| 触发信号 | ① 客户说"答案不对" ② 检索结果里看不到正确文档 ③ 答案没有依据 |
| 角色 | FDE（主），SRE（日志），数据负责人（补数据） |
| 前置条件 | 有检索日志；有 10 条可人工标注的问题；知道知识库入库范围 |
| 动作序列 | 1. 先跑 5 分钟快筛表（[排障树 §2](FDE_Troubleshooting_Tree_Wiki.md)），分清"没找到"还是"找到了答错"。<br>2. 没找到 → 查正确文档是否在库、是否对当前用户可见（N5）。<br>3. 在库里 → 查 query 改写、top-k、向量模型版本是否变了（N6）。<br>4. 找到了但答错 → 做忠实度对照（N7），判断是生成问题还是数据问题。<br>5. **一次只改一项**，改完跑同一 golden set。<br>6. 涉及越权、隐藏指令 → 立刻走安全分支（N10），停止演示。 |
| 判定标准 | **解决**：正确文档可稳定命中，忠实度回到基线。<br>**部分解决**：命中改善但排序不稳，继续观察。<br>**升级**：越权泄露/注入导致动作 → 按安全事件上报。 |
| 产物 | 节点路径记录、检索片段对照、回归报告 |
| 常见误判 | ① 召回低就换 embedding——可能只是没入库或被权限过滤。<br>② hit-rate 高就宣布没问题——正确文档排在后面照样用不上，要看 MRR。 |
| 关联知识 | [FDE_Troubleshooting_Tree_Wiki N1-N10、L1-L9](FDE_Troubleshooting_Tree_Wiki.md)；[RAG_Practice_Wiki §3-7、§9](RAG_Practice_Wiki.md) |
| 耗时参考 | 0.5-2 天（经验值，待确认） |
| 风险与合规 | OWASP LLM08：多租户向量库需权限感知隔离；检索日志须可追溯 |

---

## 6. SC-HAL-05 幻觉超标与合规拦截

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-HAL-05 |
| 场景名 | 「它编了一个数字」 |
| 触发信号 | ① 输出含无来源的数字或断言 ② 客户要求引用溯源 ③ 强监管场景要求人工签核 |
| 角色 | FDE（主），安全工程师，业务专家（签核） |
| 前置条件 | 知道哪些内容必须溯源；有可标来源的知识源；明确高风险动作清单 |
| 动作序列 | 1. 抽样 10 条输出，逐句标"有依据/无依据/与依据冲突"。<br>2. 按 [Hallucination_Governance_Wiki §3-5](Hallucination_Governance_Wiki.md) 定位成因：数据、检索、生成还是提示。<br>3. 落实"仅依据检索证据作答 + 证据编号引用"。<br>4. 设拦截：无来源的数字一律不给，改为"未找到依据"。<br>5. 高风险动作加人工批准（OWASP LLM01 官方建议）。<br>6. 复测：无依据断言数是否回到基线以下。 |
| 判定标准 | **解决**：抽样中无无来源断言，签核流程跑通。<br>**部分解决**：数字类幻觉下降但仍有表述问题。<br>**升级**：出现越权内容或被文档内指令带偏 → 安全事件。 |
| 产物 | 逐句对照表、拦截规则、签核记录 |
| 常见误判 | ① 以为换个更保守的提示词就能根治——OWASP 明确 RAG 与微调都不能完全解决注入。<br>② 把"拒答"当成幻觉治理成功——过度拒答也是失败。 |
| 关联知识 | [Hallucination_Governance_Wiki §3-5、§9、§11](Hallucination_Governance_Wiki.md)；[Domain_Deployment_Wiki §5-6](Domain_Deployment_Wiki.md)；[OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) |
| 耗时参考 | 1-3 天（经验值，待确认） |
| 风险与合规 | 强监管行业（金融/法律/医疗）必须人工签核 + 全链路审计；客户数据不得外泄 |

---

## 7. SC-MULTI-06 多 Agent 编排落地

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-MULTI-06 |
| 场景名 | 「能不能多个 Agent 分工」 |
| 触发信号 | ① 单 Agent 扛不住复杂任务 ② 客户明确要求多角色协作 ③ 任务的子步骤无法预先写死 |
| 角色 | 资深 FDE（主），架构师 |
| 前置条件 | 已证明单 Agent 或工作流确实不够；有可测的任务成功率；有沙盒环境 |
| 动作序列 | 1. 先问：这个任务能不能用固定流程解决？能 → 别上多 Agent。<br>2. 按 Anthropic 官方判据：任务开放、步骤不可预测、可接受更高成本与误差累积时才用 Agent。<br>3. 选协作模式（[Multi_Agent_Design_Wiki §2](Multi_Agent_Design_Wiki.md)），从最简单的开始。<br>4. 定通信协议与交接格式（[Multi_Agent_Protocol_Wiki §3-6](Multi_Agent_Protocol_Wiki.md)）。<br>5. 加护栏：注入传播、流氓代理、级联失败（[Multi_Agent_Security_Wiki §5](Multi_Agent_Security_Wiki.md)）。<br>6. 单独评测多 Agent 系统，不沿用单 Agent 指标（[Multi_Agent_Evaluation_Wiki §3、§6](Multi_Agent_Evaluation_Wiki.md)）。 |
| 判定标准 | **解决**：任务成功率高于单 Agent 基线，且成本在预算内。<br>**部分解决**：成功率提升但成本/延迟超预期，需优化。<br>**升级**：级联失败不可控，退回工作流方案。 |
| 产物 | 模式选择说明、通信契约、护栏清单、专项评测报告 |
| 常见误判 | ① 把"多 Agent"当成性能升级的默认选项——多数场景工作流更简单可靠。<br>② 用单 Agent 指标验收多 Agent 系统——漏掉协作失败。 |
| 关联知识 | [Multi_Agent_Design_Wiki §2、§6](Multi_Agent_Design_Wiki.md)；[Multi_Agent_Protocol_Wiki §3-6](Multi_Agent_Protocol_Wiki.md)；[Multi_Agent_Security_Wiki §5、§9](Multi_Agent_Security_Wiki.md)；[Anthropic 官方判据](https://www.anthropic.com/engineering/building-effective-agents) |
| 耗时参考 | 3-10 天（经验值，待确认） |
| 风险与合规 | 错误会跨 Agent 放大；必须沙盒测试；高风险动作人工批准 |

---

## 8. SC-COST-07 成本突然超预算

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-COST-07 |
| 场景名 | 「这个月账单怎么翻倍了」 |
| 触发信号 | ① 账单明显高于预算 ② 单请求 token 数上涨 ③ 重试/循环调用增多 |
| 角色 | FDE（主），交付经理（预算） |
| 前置条件 | 有按请求/用户/场景的计量日志；知道当前单位成本基线 |
| 动作序列 | 1. 拆账：按场景、用户、模型分别看调用量与 token。<br>2. 找异常：是否有重试风暴、循环 Agent、超长上下文。<br>3. 按 [Agent_Economics_Wiki §4](Agent_Economics_Wiki.md) 重算单位成本，对齐质量指标。<br>4. 逐项优化：关无效重试 → 压缩上下文 → 简单问题路由到更省的模型（§5）。<br>5. 加预算告警与上限（见 OWASP LLM10 Unbounded Consumption）。<br>6. 回归验证：成本下降时质量指标不得退化。 |
| 判定标准 | **解决**：单位成本回到基线区间且质量不退化。<br>**部分解决**：成本下降但质量轻微退化，需客户取舍。<br>**升级**：预算缺口无法靠优化补齐，重谈范围或预算。 |
| 产物 | 成本拆分表、优化前后对照、告警配置 |
| 常见误判 | ① 只降模型规格不看质量——省了钱却丢了效果。<br>② 把价格波动当用量问题——两者要分开看（价格易变，见规划文档 E7，须复核后入库）。 |
| 关联知识 | [Agent_Economics_Wiki §4、§5、§7](Agent_Economics_Wiki.md)；[FDE_Troubleshooting_Tree_Wiki N9/L9](FDE_Troubleshooting_Tree_Wiki.md) |
| 耗时参考 | 0.5-2 天（经验值，待确认） |
| 风险与合规 | 价格数据必须标注检索日期；不得把官网快照当长期事实 |

---

## 9. SC-HAND-08 交付验收与交接

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-HAND-08 |
| 场景名 | 「交付完你们就走了？」 |
| 触发信号 | ① 上线后客户团队要接手 ② 客户要求验收签字 ③ FDE 即将撤场 |
| 角色 | 交付经理（主），FDE，客户成功 |
| 前置条件 | 上线门禁已通过；运维与权限归属已明确；有可移交的文档与账号清单 |
| 动作序列 | 1. 对照上线检查表逐项验收（[AI_Coding_Quality_Gate_Wiki §10](AI_Coding_Quality_Gate_Wiki.md)）。<br>2. 移交四类资产：配置与提示词、评测集与基线、排障树与 FAQ、运维手册与告警。<br>3. 做一次"客户独立操作"演练：FDE 不插手，客户自己跑通一条流程。<br>4. 记录未解决问题与责任人，写进交接单。<br>5. 约定撤场后的支持窗口与升级路径。<br>6. 把本次踩的坑写成复盘条目，回流知识库。 |
| 判定标准 | **解决**：客户独立跑通、验收签字、交接单双方确认。<br>**部分解决**：资产齐全但演练未通过，延长陪跑。<br>**升级**：关键能力无人承接，不得撤场。 |
| 产物 | 验收单、资产移交清单、独立演练记录、交接单、复盘条目 |
| 常见误判 | ① 把"能演示"当"能交接"——客户自己跑不通就不算完。<br>② 交接只给文档不给评测集——后续改动无法回归。 |
| 关联知识 | [AI_Coding_Quality_Gate_Wiki §10](AI_Coding_Quality_Gate_Wiki.md)；[Domain_Deployment_Wiki §6](Domain_Deployment_Wiki.md) |
| 耗时参考 | 2-5 天（经验值，待确认） |
| 风险与合规 | 账号权限须按最小权限移交并留痕；客户数据不得带离环境 |

---

## 10. SC-PLATFORM-09 从单 Agent 升级到企业级平台

| 字段 | 内容 |
|---|---|
| 卡片 ID | SC-PLATFORM-09 |
| 场景名 | 「以后全公司都要用」 |
| 触发信号 | ① 两个以上团队在做相似 Agent ② 权限、审计口径各做各的 ③ 没人说得清有多少 Agent 在跑 ④ 第二个团队接入和第一次一样慢 |
| 角色 | 资深 FDE（主），平台团队，交付经理 |
| 前置条件 | 至少两个真实用例；有一份在跑的 Agent 清单；知道当前最痛的一个问题 |
| 动作序列 | 1. 先判断该不该建平台：用例少于两个、数据固定、单人能管 → 不建，先继续用简单方案。<br>2. 按 [Enterprise_Agent_Platform_Wiki §2](Enterprise_Agent_Platform_Wiki.md) 判定当前在 L0-L3 哪一层，写清依据。<br>3. 摸底盘点：Agent 清单、责任人、数据权限、成本、评测集，产出一张总表。<br>4. 先统一口径：指标字典 + 基线规则 + 门禁模板，让两个团队用同一套数字对话。<br>5. 再补权限与审计：最小权限、数据分区、检索日志（OWASP LLM08）。<br>6. 把重复工作做成模板/技能/插件，目标是第二个团队接入时间明显下降。<br>7. 建反馈闭环：案例资产库 → REQ → 产品改进，每季度至少一条可追溯改进。 |
| 判定标准 | **解决**：第二团队接入耗时明显低于首次，且有台账与门禁执行记录。<br>**部分解决**：口径统一但复用率未提升，继续观察。<br>**升级**：权限与审计无法满足合规要求，转平台架构专项。 |
| 产物 | 平台现状盘点表、四层定位说明、指标口径引用、权限矩阵、复用改造清单 |
| 常见误判 | ① 先建平台后找用例——建出一座没人住的空楼。<br>② 把平台当项目管理系统——看工单数而不是复用率。<br>③ 把公开案例的"两个月→一天"写进客户承诺——那是该案例的公开结果，不是通用基线。 |
| 关联知识 | [Enterprise_Agent_Platform_Wiki.md](Enterprise_Agent_Platform_Wiki.md)；[FDE_Metrics_Glossary_Wiki D 组](FDE_Metrics_Glossary_Wiki.md)；[T-04 权限矩阵](FDE_Delivery_Templates_Wiki.md)；[CASE-PUB-03](FDE_Case_Asset_Library_Wiki.md) |
| 耗时参考 | 数周至数月，取决于团队数与合规要求（经验判断，待确认） |
| 风险与合规 | 权限靠约定不靠系统会导致串库；评测口径各自为政则数字无法比较；NIST 新版为草案（2026-12-14），不得当正式标准引用 |

---

## 11. 卡片维护规则

| 项目 | 规则 |
|---|---|
| 触发更新 | 同一问题被问 ≥2 次；现场验证发现步骤失效；关联文档改版 |
| 责任人 | 每张卡写「主责角色」，不写人名；资深 FDE 复核 |
| 更新频率 | 场景卡季度复核；安全相关卡片随 OWASP 版本更新 |
| 字段完整 | 12 个字段一个都不能少，缺字段视为不合格卡片 |
| 去重 | 两张卡动作序列重合 >40% 时必须合并 |
| 阈值 | 一律写「相对基线」，不写死绝对数字；基线规则见排障树 §3 |
| 禁止 | 不得写入具名客户、真实账单、未脱敏数据 |

---

## 12. 为 Agent 生成的可执行框架

### 12.1 输入契约

\`\`\`text
required:
  symptom: 客户原话或可观测信号
optional:
  phase: poc/build/eval/launch/operate/handover
  role: 当前执行人角色
  baseline: 已知基线数据
\`\`\`

### 12.2 输出契约

\`\`\`text
1. 匹配到的卡片 ID（只给最匹配的一张,不一次给多张）
2. 缺失的前置条件清单（没有数据就先补数据,不要跳过）
3. 动作序列（逐条列出,标注每步产物）
4. 判定标准（解决 / 部分解决 / 升级）
5. 关联知识链接（精确到 §）
\`\`\`

### 12.3 判定阈值

| 检查项 | 通过条件 |
|---|---|
| 字段完整 | 12/12 |
| 判定可复核 | 第三方按同一证据能得出同一结论 |
| 不编造 | 数字门槛全部来自客户基线，或标待确认 |
| 脱敏 | 无具名客户与敏感数据 |

---

## 13. 变更记录

| 版本 | 日期 | 类型 | 变更摘要 | 来源 | 影响章节 |
|---|---|---|---|---|---|
| v1.0 | 2026-12-14 | 新建 | 建立 8 张高频场景卡与总览表；统一 12 字段；接入排障树基线与 OWASP/Anthropic 官方来源 | P2-A 体检 ISS-01/03 + 规划文档 REQ-F-002 | 全文 |
| v1.1 | 2026-12-14 | 内容扩展 | 新增 SC-PLATFORM-09（企业级平台升级）；按路线图为知识层新方向配套场景卡；章节顺延 | 路线图批次 3 + Enterprise_Agent_Platform_Wiki | 总览、§10 |

---

*这 8 张卡是第一批样板。新增卡片必须沿用同一套 12 字段，并先检查是否已有卡片覆盖同一症状。*
`;export{n as default};
