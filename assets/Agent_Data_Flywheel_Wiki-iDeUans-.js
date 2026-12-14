const n=`# Agent 数据飞轮：行为日志 → 数据 → 评测 → 训练 → 上线闭环

> 定位：讲清楚怎么把 Agent 每天产生的使用数据，变成下一版更好的 Agent。核心不是「收集日志」，而是**让每一次失败都变成可复用的训练或评测资产**。
> 标签：\`domain:platform,eval\` ｜ \`audience:developer,delivery-manager,fde-senior\` ｜ \`phase:operate\` ｜ \`type:concept,howto\`
> 版本:v1.0 ｜ 资料截至:2026-12 ｜ 来源:OpenAI 官方模型优化指南、Anthropic、LlamaIndex、OWASP；检索日 2026-12-14，见 §10
>
> **说明**：OpenAI 官方模型优化指南把 evals、提示词工程和微调描述为一个**反馈飞轮**（flywheel of feedback）；本文用这个官方概念作骨架，细节为本库工程化归纳，凡无权威依据处标「待确认」。

---

## 目录

1. [什么是数据飞轮](#1-什么是数据飞轮)
2. [五层架构](#2-五层架构)
3. [采什么：日志字段清单](#3-采什么日志字段清单)
4. [从失败里挖数据](#4-从失败里挖数据)
5. [反馈信号分级](#5-反馈信号分级)
6. [什么时候才该进训练层](#6-什么时候才该进训练层)
7. [指标口径](#7-指标口径)
8. [隐私与合规红线](#8-隐私与合规红线)
9. [失败模式](#9-失败模式)
10. [来源](#10-来源)
11. [为 Agent 生成的可执行框架](#11-为-agent-生成的可执行框架)
12. [变更记录](#12-变更记录)

---

## 1. 什么是数据飞轮

\`\`\`text
用户使用 → 行为日志 → 失败样本 → 标注与脱敏 → golden set / 训练集
    ↑                                                  ↓
    └──── 上线新版本 ← 回归门禁 ← 训练/提示词改进 ←──────┘
\`\`\`

OpenAI 官方模型优化指南的说法是：模型输出非确定性、行为随快照与模型族变化，开发者必须持续测量和调整；评测、提示词工程与微调三者结合，形成**反馈飞轮**，带来更好的提示词和更好的训练数据。

**和「日志分析」的区别**：日志分析回答「发生了什么」；飞轮回答「这次发生的事，怎么变成下一版的能力」。如果日志看完就删，飞轮就没转起来。

---

## 2. 五层架构

| 层 | 职责 | 最小产物 | 本库对应 |
|---|---|---|---|
| L1 采集 | 记录每次请求的输入、上下文、检索、输出、成本、结果 | 带 trace id 的结构化日志 | [Agent_Observability_Security_Wiki §3-4](Agent_Observability_Security_Wiki.md) |
| L2 治理 | 脱敏、权限过滤、去重、一致性检查 | 可入库数据集 + 脱敏记录 | [Memory_Security_Wiki.md](Memory_Security_Wiki.md) |
| L3 评测 | 从真实失败中构造 golden set，锁定版本 | golden set vN + 基线快照 | [Eval_Infrastructure_Wiki §3](Eval_Infrastructure_Wiki.md) |
| L4 训练 | SFT / 强化学习 / 提示词改造 | 候选模型或提示词版本 | [Agent_Fine_Tuning_Wiki.md](Agent_Fine_Tuning_Wiki.md) |
| L5 发布 | 回归、门禁、灰度、回滚 | 回归报告 + 上线记录 | [FDE_SOP_Library_Wiki §3](FDE_SOP_Library_Wiki.md) |

**关键约束**：每一层都要能追溯到上一层。没有 trace id，就无法判断「这条训练样本来自哪次失败」；没有 golden set 版本，就无法判断「这次提升是真的还是题变简单了」。

---

## 3. 采什么：日志字段清单

| 字段组 | 建议字段 | 为什么要 |
|---|---|---|
| 标识 | trace id、会话 id、用户角色（非实名） | 串联同一次交互；便于追溯 |
| 输入 | 问题原文、时间、渠道 | 还原现场 |
| 上下文 | 检索片段 id、命中文档版本、top-k 配置 | 定位检索问题 |
| 输出 | 回答、引用编号、拒答标记 | 判断忠实度与合规 |
| 工具 | 调用的工具、参数、返回状态 | 定位工具链失败 |
| 信号 | 点赞/点踩、重试、改写、转人工、投诉 | 判断用户是否真的满意 |
| 成本 | token 数、模型版本、延迟 | 成本与性能归因 |
| 人工 | 复核人角色、复核结论、签核时间 | 强监管场景必备 |

> 字段清单是本库建议（待确认），需按客户合规要求裁剪。**不要在日志里放密钥、身份证号等敏感信息。**

---

## 4. 从失败里挖数据

**最值钱的是失败样本，不是成功样本。** 成功案例只能证明系统本来就会；失败案例才能告诉飞轮往哪转。

| 失败类型 | 从日志里怎么找 | 转成什么 |
|---|---|---|
| 检索没找到 | hit-rate 低、引用为空 | golden set 新题 + 应命中文档标注 |
| 检索找到但排太后 | MRR 低但 hit-rate 正常 | 重排训练样本或 top-k 调参依据 |
| 答案不忠实 | faithfulness 低 | SFT 反例（"不该这么说"） |
| 答非所问 | answer relevancy 低 | 提示词改造或 SFT 正例 |
| 合规问题 | 无来源断言、越权内容 | 护栏规则 + 负向测试用例 |
| 成本异常 | token 暴增、重试堆积 | 路由规则或压缩策略 |

**最小闭环单元**：一条失败记录 + 一个标注 + 一个回归测试用例。三者缺一，飞轮就断。

---

## 5. 反馈信号分级

| 级别 | 信号 | 可信度 | 怎么用 |
|---|---|---|---|
| S1 显式 | 点踩、投诉、明确纠错 | 高 | 直接进入待标注队列 |
| S2 隐式 | 重试、改写、转人工 | 中 | 聚合后抽样复核，不单条采信 |
| S3 行为 | 停留时长、未完成会话 | 低 | 只做趋势观察，不直接训练 |

**常见坑**：把「重试」当成好评或差评都不对——用户可能是在补充信息。必须结合上下文判断，且抽样复核。

---

## 6. 什么时候才该进训练层

> 这是本库的决策建议（待确认），依据是 OpenAI 官方「评测 + 提示词 + 微调」的组合思路。

| 现象 | 先做什么 | 什么时候考虑训练 |
|---|---|---|
| 指令理解不稳 | 改提示词 + 加示例 | 提示词已穷尽仍不稳 |
| 格式不合规 | 结构化输出约束 + 校验 | 约束无效时 |
| 领域术语总出错 | 补检索知识 | 知识充足但表达仍错 |
| 特定任务成功率低 | 先建 golden set 量化 | 有足够干净样本且评测证明可提升 |
| 需要稳定风格 | 提示词 + 模板 | 风格一致性要求高且量大 |

**硬前提**：没有 golden set 就没有训练论证。先能量化，才谈改进。

---

## 7. 指标口径

| 指标 | 定义 | 数据来源 | 目的 |
|---|---|---|---|
| 样本转化率 | 进入标注的失败数 / 失败总数 | 标注队列 | 飞轮有没有在转 |
| 标注一致率 | 多人标注一致数 / 抽检数 | 标注记录 | 数据质量 |
| 数据新鲜度 | 最新样本距今天数 | 日志时间戳 | 是否还在持续采集 |
| 回归通过率 | 通过回归的版本数 / 候选版本数 | 回归报告 | 训练是否真的带来提升 |
| 复用率 | 被下游使用的样本数 / 标注样本数 | 数据集引用 | 标注有没有白做 |

> 指标定义沿用 [FDE_Metrics_Glossary_Wiki.md](FDE_Metrics_Glossary_Wiki.md) 的原则：不给绝对阈值，按基线相对判断。

---

## 8. 隐私与合规红线

- **OWASP LLM02:2025 Sensitive Information Disclosure**：敏感信息可能通过模型与应用泄露；训练数据必须脱敏并做来源控制；
- **OWASP LLM08:2025**：向量库与嵌入需权限感知分区，知识来源需认证，检索活动需不可变日志；
- **数据最小化**：只采业务必需字段，明确保留期限（期限由客户合规要求确定，待确认）；
- **禁止**：把客户数据直接用于跨客户训练；把未脱敏数据写入 golden set；绕过客户授权导出日志。

> 具体排查见 [FDE_Troubleshooting_Tree_Wiki §7](FDE_Troubleshooting_Tree_Wiki.md)。

---

## 9. 失败模式

| 失败模式 | 表现 | 规避 |
|---|---|---|
| 只采成功样本 | 飞轮转不出改进 | 明确采集失败与负例 |
| 日志没有 trace id | 无法追溯到具体失败 | 每次请求生成唯一标识 |
| 反馈信号延迟 | 训练时结果还没出来 | 定义信号成熟窗口（待确认） |
| golden set 不锁版本 | 提升无法归因 | 每次实验锁定题集版本 |
| 垃圾进垃圾出 | 训练后反而变差 | 标注一致率门禁 + 抽样复核 |
| 权限串库 | 一个客户数据进了另一个客户的训练集 | 数据集分区 + 来源认证 |
| 飞轮变成人工负担 | 标注队列无人处理 | 设最小标注配额与责任人角色 |

---

## 10. 来源

**外部权威（检索日 2026-12-14）**
- OpenAI，Model optimization / fine-tuning guide（evals + prompt engineering + fine-tuning 构成 feedback flywheel）：<https://platform.openai.com/docs/guides/fine-tuning>
- OpenAI，Fine-tuning best practices（数据质量与平衡建议；页面同时提示 fine-tuning 平台正在收缩，见微调篇）：<https://platform.openai.com/docs/guides/fine-tuning-best-practices>
- Anthropic，《Building effective agents》（2024-12-19，强调先简后繁与评测）：<https://www.anthropic.com/engineering/building-effective-agents>
- LlamaIndex，Evaluating（golden set 与检索/响应评估）：<https://developers.llamaindex.ai/python/framework/module_guides/evaluating/>
- OWASP GenAI，LLM Top 10 2025：<https://genai.owasp.org/llm-top-10/>

**库内**
- [Eval_Infrastructure_Wiki.md](Eval_Infrastructure_Wiki.md)、[Agent_Observability_Security_Wiki.md](Agent_Observability_Security_Wiki.md)、[FDE_Metrics_Glossary_Wiki.md](FDE_Metrics_Glossary_Wiki.md)、[Agent_Fine_Tuning_Wiki.md](Agent_Fine_Tuning_Wiki.md)

---

## 11. 为 Agent 生成的可执行框架

### 11.1 输入契约

\`\`\`text
required:
  source: 日志来源 / 失败工单 / 客户反馈
  problem: 要改进的具体问题
optional:
  golden_set_version: 现有题集版本
  constraints: 脱敏与保留期限要求
\`\`\`

### 11.2 输出契约

\`\`\`text
1. 失败样本清单（带 trace id 与证据）
2. 标注方案（字段、责任人角色、一致率抽检）
3. 转化产物：golden set 新题 / 训练样本 / 护栏规则（三选一）
4. 回归门禁：上线前必须验证的指标
5. 待确认项：脱敏规则、保留期限等无依据内容不得填死
\`\`\`

### 11.3 判定阈值

| 检查项 | 通过条件 |
|---|---|
| 可追溯 | 每条样本能回溯到原始 trace |
| 不编造 | 无真实数据时不得填指标值 |
| 合规 | 脱敏与权限检查通过 |
| 可闭环 | 样本有明确的回归验证路径 |

---

## 12. 变更记录

| 版本 | 日期 | 类型 | 变更摘要 | 来源 | 影响章节 |
|---|---|---|---|---|---|
| v1.0 | 2026-12-14 | 新建 | 建立五层飞轮架构、日志字段、失败转化、反馈分级、训练判据、合规红线与失败模式 | OpenAI / Anthropic / LlamaIndex / OWASP 官方来源 + 索引 §6 方向 | 全文 |

---

*飞轮转不转，不看采了多少日志，看下一次上线是不是真的因为上一次的失败而变好。*
`;export{n as default};
