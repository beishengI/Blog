const n=`# 企业级 Agent 平台：从单 Agent 到组织级落地

> 定位：讲清楚一个组织要把 Agent 从「几个人做出来的 demo」变成「全公司能稳定用的能力」，需要哪些层、哪些治理、哪些闭环。
> 标签：\`domain:platform\` ｜ \`audience:developer,delivery-manager,fde-senior\` ｜ \`phase:build,eval,launch,operate\` ｜ \`type:concept,howto\`
> 版本:v1.0 ｜ 资料截至:2026-12 ｜ 来源:Palantir 官方架构文档、OpenAI 官方页面、NIST AI RMF、OWASP GenAI；检索日 2026-12-14，见 §10
>
> **说明**：本文用官方材料搭骨架，用本库已有文档填细节。凡属本库归纳而非官方原文的，明确标注；无依据的数字标「待确认」。

---

## 目录

1. [什么时候需要平台](#1-什么时候需要平台)
2. [四层演进：从玩具到基础设施](#2-四层演进从玩具到基础设施)
3. [平台参考架构](#3-平台参考架构)
4. [治理：用四件事管住风险](#4-治理用四件事管住风险)
5. [权限与安全：人和 Agent 都受管](#5-权限与安全人和-agent-都受管)
6. [评测与上线门禁](#6-评测与上线门禁)
7. [交付闭环：一线反馈怎么回到产品](#7-交付闭环一线反馈怎么回到产品)
8. [常见失败模式](#8-常见失败模式)
9. [落地顺序建议](#9-落地顺序建议)
10. [来源](#10-来源)
11. [为 Agent 生成的可执行框架](#11-为-agent-生成的可执行框架)
12. [变更记录](#12-变更记录)

---

## 1. 什么时候需要平台

**不需要平台的信号**：一两个用例、一个团队、数据固定、改动少。这时用现成工具加脚本就够了，上平台是给自己找麻烦。

**需要平台的信号**：

- 多个团队在重复造轮子，同一个能力被写好几遍；
- 权限、审计、合规要求跨团队一致，靠人盯不住；
- Agent 数量多到没人说得清「哪个在用、谁负责、效果怎么样」；
- 每次上线都要手工改一堆配置，出错靠运气；
- 一线的经验回不到产品，第二个团队接入和第一次一样慢。

> 平台不是技术升级的勋章，是**复用和治理的成本划算了**才建的东西。

---

## 2. 四层演进：从玩具到基础设施

> 这四层是本库对官方材料的归纳，方便判断自己站在哪一层，不是行业标准（待确认）。

| 层 | 形态 | 谁在管 | 典型问题 | 本库对应 |
|---|---|---|---|---|
| L0 单 Agent | 一个人、一个脚本、一个提示词 | 个人 | 换个人就跑不起来 | [LLM_Skills_Wiki.md](LLM_Skills_Wiki.md) |
| L1 多 Agent / 工作流 | 多个角色分工，有固定流程 | 小团队 | 协作失败、成本失控 | [Multi_Agent_Design_Wiki.md](Multi_Agent_Design_Wiki.md) |
| L2 平台化 | 统一工具链、评测、权限、部署 | 平台团队 + 交付团队 | 复用与治理 | 本文 |
| L3 组织级 | 业务对象模型 + 跨系统动作 + 持续交付 | 组织级治理 | 差异化与规模化 | [Enterprise_Agent_Platform_Wiki.md](Enterprise_Agent_Platform_Wiki.md) 自身 + [FDE_Role_Competency_Wiki.md](FDE_Role_Competency_Wiki.md) |

判断标准很简单：**第二个团队接入要多久？** OpenAI 公开案例中，通过把定制代码替换成通用框架上的技能与插件，首次部署两个月，第二个团队一天（详见 [CASE-PUB-03](FDE_Case_Asset_Library_Wiki.md)）。这个比值就是平台化有没有起效的最直接证据。

---

## 3. 平台参考架构

### 3.1 官方三层平台（Palantir）

Palantir 官方文档把企业架构拆成三个平台，合起来称为「企业操作系统」：

| 平台 | 官方定位 | 它管什么 |
|---|---|---|
| **Apollo** | 持续交付平台 | 管理底层基础设施；编排每天数千次零停机升级，覆盖数百个服务与资产 |
| **Foundry** | 数据运营平台 | 数据管理、逻辑编写、Ontology 开发、分析、工作流开发 |
| **AIP** | 生成式 AI 平台 | 安全连接大模型、构建 Agent 与自动化的工具链、AI 应用，以及**用于治理生产环境 AI 工作流的 Evals 框架** |

官方还把 AIP + Foundry 概括为九组能力：Ontology 语言/引擎/工具链；数据服务/逻辑服务/工作流服务；分析与应用/自动化/产品交付工具链。这九组能力共用六项网格级组件：**存储、计算、网络、安全、治理、工作区**，全部由 Apollo 支撑。

> 这说明一件事：**评测和治理不是附加功能，是平台的一等公民**。AIP 直接内置 Evals 框架就是这个信号。

### 3.2 Ontology：把业务对象讲清楚

Palantir 官方描述中，Ontology 把企业的数据、逻辑、动作和安全策略整合为一种人和 AI Agent 都能使用的表示：

- **名词**：工厂、产线、客户订单等业务对象；
- **动词**：更新采购单、改变配送策略、运行多步模拟等动作；
- 每个名词和动词都可以由业务规则、机器学习模型、优化器等驱动；
- 对象、链接、动作、函数都带安全控制，保证人和 Agent 操作时都有护栏。

**通俗理解**：平台要有一份「公司共同语言词典」。没有它，每个 Agent 都按自己的理解办事，跨团队协作必然乱。

### 3.3 统一安全架构

Palantir 官方文档把安全分成三个 sphere：

1. **基础设施层**：服务网格内每个组件零信任——按身份、设备健康、验证结果做访问门控，默认假设会被攻击；
2. **平台层**：人和 Agent 都受严格访问范围控制，支持基于角色、标记、目的的访问控制，并关联自动化的血缘与审计；
3. **企业层**：加密、审计日志、授权、认证与客户已有的身份提供商、信息安全工具集成。

---

## 4. 治理：用四件事管住风险

NIST《AI 风险管理框架》1.0 于 2023 年发布，是自愿使用的指南；官方 Playbook 明确说它**不是清单，也不是必须逐步执行的流程**。框架的四个核心功能是：

| 功能 | 含义 | 在 Agent 平台上对应什么 |
|---|---|---|
| **Govern**（治理） | 建立治理制度与风险文化 | 谁有权上线、谁签核、风险容忍度 |
| **Map**（映射） | 理解系统所处的情境与风险 | 这个 Agent 用在哪个流程、影响谁 |
| **Measure**（度量） | 用测试与指标评估风险 | golden set、回归、护栏效果 |
| **Manage**（管理） | 按优先级处理风险 | 门禁、告警、回滚、升级路径 |

> 时效提醒：NIST 官网显示，2026-12-09 发布了新版草案（SI RMF 2.0），征求意见截至 2027-02-08。**截至检索日 2026-12-14 仍为草案**，不要把它当正式标准引用。

**平台的治理最小集**（本库归纳）：

- 每个 Agent 有唯一责任人角色；
- 每次变更有记录、有回归、有签核；
- 每个高风险动作有人工批准；
- 每周能看到「哪些 Agent 在跑、效果如何、成本高不高」。

---

## 5. 权限与安全：人和 Agent 都受管

OWASP LLM08:2025 明确列出 RAG 向量库的风险：越权访问与数据泄露、跨上下文泄露、嵌入反演、数据投毒、行为改变。官方缓解方向：

- 权限感知的向量与嵌入存储，数据集严格逻辑分区；
- 知识来源校验与来源认证；
- 多来源合并前审查，打标签做分类分级；
- 不可变的检索日志，便于发现异常。

OWASP LLM01:2025 还强调：**RAG 与微调都不能完全解决提示注入**。所以平台层要做的是限制影响面，而不是指望某次调参彻底免疫：

- 输入输出过滤；
- 外部内容明确标记并隔离；
- 最小权限；
- 高风险动作人工批准；
- 对抗测试常态化。

**落到本库**：具体排查动作看 [FDE_Troubleshooting_Tree_Wiki §7](FDE_Troubleshooting_Tree_Wiki.md)，行业场景看 [Domain_Deployment_Wiki §5-6](Domain_Deployment_Wiki.md)。

---

## 6. 评测与上线门禁

OpenAI 官方的 Presence 页面描述了企业 Agent 的可信机制：通过**模拟、评测、护栏与升级路径**验证性能；定义政策与权限；由评估、护栏和人工批准治理每一次变更；并用生产环境的对话与质量信号持续改进。

把这些变成平台能力，需要四样东西：

| 能力 | 最小形态 | 本库对应 |
|---|---|---|
| 评测集 | 每个 Agent 一份 golden set，带版本 | [Eval_Infrastructure_Wiki §3](Eval_Infrastructure_Wiki.md) |
| 门禁 | 哪些指标不得退化，谁签核 | [SC-EVAL-02](FDE_Scenario_Cards_Wiki.md) |
| 沙盒与模拟 | 上线前在隔离环境跑一遍 | [FDE_SOP_Library_Wiki §3](FDE_SOP_Library_Wiki.md) |
| 生产反馈 | 真实使用信号回流到评测集 | [FDE_Case_Asset_Library_Wiki §9](FDE_Case_Asset_Library_Wiki.md) |

**关键区别**：单 Agent 阶段评测是「这次做得好不好」；平台阶段评测是「所有 Agent 有没有集体退化」。后者需要统一口径，否则不同团队的数字没法比。指标定义见 [FDE_Troubleshooting_Tree_Wiki §10](FDE_Troubleshooting_Tree_Wiki.md)。

---

## 7. 交付闭环：一线反馈怎么回到产品

Palantir 官方把 Forward Deployed Engineering 称为**「人类版反向传播」**：工程师尽可能靠近问题，同时与核心工程团队协同，不断综合反馈并发布新功能。

OpenAI 官方文章给了同一逻辑的另一面：一次合作要为下一位客户留下更好的起点；如果底层产品进步到同类问题不再需要 FDE，那团队就完成了职责。

把这个闭环画出来：

\`\`\`text
客户现场问题
   ↓  FDE 定义问题、搭评测平台
失败模式 + 能力差距
   ↓  回填 golden set / 场景卡 / 排障树
产品团队改进工具与研究团队补模型能力
   ↓  通用能力 + 技能/插件
下一个团队接入更快
   ↓
回到客户现场，寻找更难的问题
\`\`\`

**平台团队的 KPI 不该是「建了多少功能」，而是「第二个团队的接入时间缩短了多少」**（本库建议，非官方制度，待确认）。

---

## 8. 常见失败模式

| 失败模式 | 现场表现 | 规避办法 |
|---|---|---|
| 先建平台后找用例 | 平台很漂亮，没人在用 | 先有两个以上真实用例再建 |
| 把平台当项目管理系统 | 只有看板没有能力复用 | 看「复用率」而不是「工单数」 |
| 权限靠约定不靠系统 | 串库泄露只是时间问题 | 权限感知存储 + 审计日志 |
| 评测口径各自为政 | 各团队分数没法比 | 统一指标字典 + 统一基线规则 |
| 定制代码越堆越多 | 第二个团队接入和第一次一样慢 | 定期做「定制 → 通用能力」改造 |
| 一线反馈回不去 | 同类坑被踩无数次 | 案例资产库 + REQ 转换规则 |

---

## 9. 落地顺序建议

> 本节是本库建议，不是任何厂商的官方实施路径（待确认）。

| 阶段 | 先做什么 | 出口判据 |
|---|---|---|
| 1. 摸底 | 盘点现有 Agent、责任人、数据权限、成本 | 有一张完整清单 |
| 2. 统一口径 | 指标字典、基线规则、门禁模板 | 两个团队用同一套数字能对话 |
| 3. 权限与审计 | 身份、角色、数据分区、检索日志 | 越权测试通过 |
| 4. 复用底座 | 把重复工作做成模板/技能/插件 | 第二团队接入时间明显下降 |
| 5. 反馈闭环 | 案例库 → REQ → 产品改进 | 每季度有可追溯的改进条目 |

**不要反过来做**。先买平台再补治理，通常得到的是一座没人愿意住的空楼。

---

## 10. 来源

**外部权威（检索日 2026-12-14）**
- Palantir，AIP / Foundry / Apollo 官方架构文档：<https://palantir.com/docs/foundry/architecture-center/platforms/>
- Palantir，Architecture Center Overview（FDE 方法论与 Ontology）：<https://palantir.com/docs/foundry/architecture-center/overview/>
- OpenAI，《前线部署工程在 OpenAI 意味着什么》（2026-10-22）：<https://openai.com/zh-Hans-CN/index/forward-deployed-engineering-means/>
- OpenAI，OpenAI Presence 官方页面：<https://openai.com/zh-Hans-CN/business/openai-presence/>
- NIST，AI Risk Management Framework 页面：<https://www.nist.gov/itl/ai-risk-management-framework>
- NIST，AI RMF Playbook（四功能 Govern/Map/Measure/Manage）：<https://airc.nist.gov/airmf-resources/playbook/>
- OWASP，LLM01:2025 Prompt Injection：<https://genai.owasp.org/llmrisk/llm01-prompt-injection/>
- OWASP，LLM08:2025 Vector and Embedding Weaknesses：<https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/>

**库内**
- [FDE_Troubleshooting_Tree_Wiki.md](FDE_Troubleshooting_Tree_Wiki.md)、[FDE_SOP_Library_Wiki.md](FDE_SOP_Library_Wiki.md)、[FDE_Case_Asset_Library_Wiki.md](FDE_Case_Asset_Library_Wiki.md)、[Multi_Agent_Design_Wiki.md](Multi_Agent_Design_Wiki.md)、[Eval_Infrastructure_Wiki.md](Eval_Infrastructure_Wiki.md)

---

## 11. 为 Agent 生成的可执行框架

### 11.1 输入契约

\`\`\`text
required:
  current_level: L0 / L1 / L2 / L3
  pain_point: 当前最痛的一个问题
optional:
  team_count: 使用团队数
  compliance: 合规与审计要求
\`\`\`

### 11.2 输出契约

\`\`\`text
1. 当前层级判定 + 依据
2. 是否该建平台（是/否 + 理由）
3. 若该建: 按 §9 的阶段给下一步唯一动作
4. 最小治理集清单（责任人 / 门禁 / 权限 / 审计）
5. 待确认项: 无权威依据的内容不得填数字
\`\`\`

### 11.3 判定阈值

| 检查项 | 通过条件 |
|---|---|
| 可核实 | 架构与治理事实附官方来源与检索日期 |
| 不越界 | 本库归纳与官方原文分别标注 |
| 可执行 | 每条建议有出口判据 |
| 不编造 | 效果数字一律引用具体公开案例，不作通用承诺 |

---

## 12. 变更记录

| 版本 | 日期 | 类型 | 变更摘要 | 来源 | 影响章节 |
|---|---|---|---|---|---|
| v1.0 | 2026-12-14 | 新建 | 建立四层演进、平台参考架构、NIST 四功能治理、权限安全、评测门禁、交付闭环与落地顺序；全部外部事实标注来源与检索日 | Palantir / OpenAI / NIST / OWASP 官方来源 + Q-R-03 决策 | 全文 |

---

*平台的价值不是让组织看起来先进，而是让第二个团队少走一遍第一个团队走过的弯路。*
`;export{n as default};
