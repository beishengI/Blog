/**
 * 网页简历结构化数据。
 *
 * 事实来源：用户提供的《FDE全栈开发-张栋栋》（2026-12-14 版，一页，原件手机号已脱敏）；
 * 公开版 PDF 由 scripts/resume/fde-2026-12.html 重建并脱敏（完整手机号 → 153****3881，
 * 移除 GPA / 专业排名 / 单科分数，客户名匿名化，证件照换成半调肖像）。
 * 只写材料中出现的数字、名词与结果；未出现的信息不补写。
 * 隐私约定：完整手机号不进入源码，只保留脱敏形式；GPA / 排名 / 平均分按站点规则不展示。
 */

export const resumeHero = {
  name: '张栋栋',
  handle: '北省',
  role: 'FDE / 全栈开发工程师',
  targetRole: 'FDE / 全栈开发工程师（AI 应用交付 · AI + 医疗 / 工业）',
  facts:
    '医学 + 计算机双背景，2 段 AI 实习。2026.11 起在福鑫数科参与三条已上线医疗 AI 产品线；此前在引力云把合同预审智能体从 0 做到 1，并驻场完成 MES 与出租车平台迁移。能全栈开发、驻场交付，也能训模型、调推理服务。',
  tags: ['FDE / 驻场交付', 'AI 产品 / 需求调研', 'AI 应用 / Agent', '医学影像 AI'],
  email: '1611045292@qq.com',
  github: 'beishengI',
  location: '湖北 · 武汉',
  phoneMasked: '153****3881',
  resumePdf: '/resume/zhangdongdong-resume-2026-12.pdf',
  resumePdfPreview: '/resume/zhangdongdong-resume-2026-12-preview.webp',
  /** 网页 /resume 打印的完整版；在简历页作为「完整版」入口保留 */
  resumePdfFull: '/resume/zhangdongdong-resume.pdf',
};

export const resumeFacts = [
  { value: '7', label: '项工程作品' },
  { value: '2', label: '段企业实习' },
  { value: '3', label: '条上线产品线' },
  { value: '40', label: '篇知识文档' },
];

export interface ResumeProject {
  name: string;
  tag: string;
  period: string;
  points: string[];
  stack: string[];
  link?: string;
  slug?: string;
}

export interface ResumeOrg {
  company: string;
  short: string;
  logo: string;
  logoAlt: string;
  /** 企业所在领域，显示在姓名牌上 */
  industry: string;
  industryEn: string;
  /** 品牌色：铭牌底纹与行业标签取色 */
  brand: string;
}

export interface ResumeInternship extends ResumeOrg {
  role: string;
  period: string;
  location: string;
  points: string[];
  tags: string[];
}

/**
 * 实习经历。两家公司的 logo 来自各自品牌资产（public/brand/），
 * industry 是业务领域标签，便于一屏之内看清「在哪一行、做什么产品」。
 */
export const resumeInternships: ResumeInternship[] = [
  {
    company: '福鑫数科（武汉）人工智能有限公司',
    short: '福鑫数科',
    logo: '/brand/fusionai-mark.png',
    logoAlt: '福鑫数科 FusionAi logo',
    industry: 'AI + 医疗',
    industryEn: 'AI FOR HEALTHCARE',
    brand: '#f26522',
    role: 'AI 产品工程师 · 医院 AI 产品交付',
    period: '2026.11 – 至今',
    location: '湖北 · 武汉',
    points: [
      '工作概述：AI 产品工程师，方向「AI + 医疗」；参与某市中医院三条已上线医疗 AI 产品线（生成式电子病历、病历内涵质控、AI 智能预问诊）的需求调研、PRD、测试验收与现场上线，跨研发 / 信息科 / 临床科室推进；另参与某省级直属医院项目前期需求调研与系统演示汇报。',
      '生成式电子病历：按「三层角色 × 四类范围 × 六类需求」梳理诉求并排出需求统计表，独立完成 PRD 与系统功能测试记录报告；门诊侧诊间对话实时转写、副屏伴随辅助诊疗，住院侧预问诊采集 + 预病历跑批 + 移动查房，覆盖入院记录、首程、查房记录、出院小结，并配文书时效性质控；生成链路做成「工作流 / 提示词」双路径，拆读现有 System / User Prompt 后重排工作流编排。发版线定在重点医生使用率 ≥ 80%、修改率 < 20%；测试查出功能缺陷 5 处、SQL 报错 2 处，其中 HIS 接口异常导致病历同步不到医生端的 1 处已定位并推动修复。',
      '病历内涵质控：设计「机器初审 → 科室处置 → 院级裁定 → 医生整改」人机闭环与三级卡控，误报必须填原因并自动沉淀为规则负样本；住院线按运行 / 提交 / 终末三阶段质控并区分科级与院级审批，门诊线单设质控中心与报表口径；对照《福建省住院病历质量评定表》逐项配规则，摸清已部署模型的 context_window 与 token 上限，完成医生端部署与字段—HIS 映射核对。操作手册与培训手册按五类角色拆分内容与课时。',
      'AI 智能预问诊：把选项式问答改成语音转文字的对话式问诊，完成率 30–40% → 80%；门诊由掌上医院挂号后扫码进入、结果供医生接诊时引入，住院由入院前填报汇入预病历初稿；接口与 HIS / EMR / 掌医对接并全链路 SM2 加密；排查趋势分析页数据异常与「未同步医生端」缺陷，定位为 HIS 接口报错并上报跟踪。',
    ],
    tags: ['生成式电子病历', '病历内涵质控', '智能预问诊', '医院实施'],
  },
  {
    company: '武汉引力云科技有限公司',
    short: '引力云',
    logo: '/brand/yinliyun-mark.png',
    logoAlt: '武汉引力云科技 logo',
    industry: '智能制造 · 企业软件',
    industryEn: 'SMART MANUFACTURING',
    brand: '#0b9fe0',
    role: '全栈开发工程师 · 企业系统交付',
    period: '2026.06 – 2026.11',
    location: '湖北 · 武汉',
    points: [
      '工作概述：独立负责出租车运营管理平台重构迁移；作为 MES 项目组核心开发，负责工单全生命周期、追溯与 PLC 采集；主责合同预审 AI 产品 0→1 落地；直接对接客户业务与生产部门，覆盖需求 → 方案 → 开发 → 迁移 → 上线 → 运维。',
      '企业合同预审辅助智能体（主责落地，2026.06–2026.07）：7 周完成 0→1 交付；把大模型限定在字段抽取与口径对齐，判定下沉自研 Java 规则引擎（金额比率 / 精确值 / 日期 / 文本相似度 / DSL 共 5 种模式），外套五道防幻觉与白盒溯源护栏；交付规则 DSL 与无代码配置中心（52+ 算子 / 20 模板 / 21 配置接口）。同一输入重复判定零翻转、单字段 <100ms（原 LLM 方案 10–30 秒），字段编造率 9.8% → 0，对抗测试通过率 80% → 95.7%，核心字段准确率 84.0%（50 份真实合同金标准）。',
      '出租车运营管理平台重构迁移（独立负责，2026.06–2026.09）：老旧 PHP + Java 双栈单体，92 张业务表 / 6.9 万条数据 / 5.1G 附件、无备份（RPO≈60 天）。主导重构至 Spring Boot 3 + Vue3，设计「水位增量 + 主键∨时间戳兜底 + 幂等清洗 + 三重对账」迁移管道，治理 1,416 行脏数据与 62,804 行重复数据；3 个月完成生产切换、数据零丢失（88 张表对账 src_only=0）；月欠费统计 60s+ 超时 → 毫秒级、单车欠费 349ms → 11.2ms；交付 96 套表单 / 219 条 JS 增强 / 150 个迁移脚本。',
      '重庆超力追溯 MES（项目组核心开发，2026.07–2026.11）：在 JeeLowCode 低代码平台二开电动压缩机总成装配线 MES，67 项功能分 10 组，覆盖工单、执行、质量、仓储、追溯、设备与看板；完成现场需求澄清（7 条痛点 / 14 条问题），设计工单多状态机与「1 SN = 1 件」末道扫 SN 报工，SN / 客户码 / 采集码三码追溯，追溯事件边只增不改；把 PLC 采集（mes_equipment_trace）与追溯事件（mes_trace_event）用 10 秒同步任务解耦，采集断流不回滚追溯、可重放；落地 65 张 mes_* 业务表、18 工位 19 道工序，2026-11-11 生产机全量部署，接口回归 69 条断言全绿。',
    ],
    tags: ['合同预审 AI', '低代码平台', '数据迁移', 'MES / 追溯'],
  },
];


export const resumeProjects: ResumeProject[] = [
  {
    name: '医疗 AI 产品线 · 某市中医院',
    tag: '需求分析 · PRD · 规则配置 · 测试验收 · 三款均已上线',
    period: '2026.11 – 至今',
    points: [
      '生成式 AI 电子病历：医生写病历占掉大量接诊时间，AI 生成要嵌进现有流程、又不能打乱医生习惯，门诊与住院还是两条业务线。按「三层角色 × 四类范围 × 六类需求」梳理诉求、排出需求统计表，独立写完 PRD 和系统功能测试记录报告；门诊走诊间对话实时转写生成病历、副屏伴随辅助诊疗，住院走预问诊采集 + 预病历跑批 + 移动查房，覆盖入院记录、首程、查房记录、出院小结，并配文书时效性监控；生成链路做成「工作流 / 提示词」双路径，拆读现有 System / User Prompt 后重排工作流编排。发版线定在重点医生使用率 ≥ 80%、修改率 < 20%；测试查出功能缺陷 5 处、SQL 报错 2 处，其中 HIS 接口异常致病历同步不到医生端、卡住核心流程的 1 处已推动修复。',
      '病历内涵质控系统：质控长期靠人工抽检，漏报难追溯，而 AI 判定的每一条都得能解释、能追责。设计「机器初审 → 科室处置 → 院级裁定 → 医生整改」人机闭环和三级卡控，误报必须填原因并自动沉淀为规则负样本；住院线按运行 / 提交 / 终末三阶段分别质控并区分科级与院级审批，门诊线单设质控中心与报表口径；对照《福建省住院病历质量评定表》逐项配规则，摸清已部署模型的 context_window 与 token 上限，完成医生端部署和字段—HIS 映射核对；操作手册与培训手册按五类角色拆分内容与课时。',
      'AI 智能预问诊：患者就诊前信息采集缺失，原选项式问答填答繁琐、完成率仅 30–40%，诊疗数据又不得出院。改成语音转文字的对话式问诊，门诊线由掌上医院挂号后扫码进入、结果供医生接诊时引入，住院线由入院前填报汇入预病历初稿；接口与 HIS / EMR / 掌医对接并全链路 SM2 加密。问诊完成率稳步升到 80%；排查出趋势分析页数据异常和「未同步医生端」缺陷，定位为 HIS 接口报错并上报跟踪。',
    ],
    stack: ['需求调研', 'PRD', '规则配置', '测试验收', 'HIS / EMR', 'SM2'],
  },
  {
    name: '企业合同预审辅助智能体',
    tag: '主责落地 0→1 · AI 方案设计 · 效果评测 · 兜底设计',
    period: '2026.06 – 2026.07',
    slug: 'contract-agent',
    points: [
      '设计「大模型感知 + 代码判定」三层架构：大模型只负责抽取字段、对齐三单口径，判定下沉自研 Java 规则引擎（金额比率 / 精确值 / 日期 / 文本相似度 / DSL 共 5 种模式）；规则用 DSL 写，52+ 算子 / 20 模板，新增合同类型不用改代码；外套五道防幻觉与白盒溯源护栏（数值回原文锚定 ±120 字符、页码校验、逐侧验证、低置信拦截、比例守卫）。',
      '同一份输入重复判定零翻转，单字段判定 <100ms（原 LLM 方案 10–30 秒），三单预审 30–90 秒出报告；字段编造率 9.8% → 0，对抗测试通过率 80% → 95.7%，核心字段准确率 84.0%（50 份真实合同金标准）；7 周独立完成设计 → 开发 → 生产对接，交付 354 个单测、SSE 实时进度与 6 态审查状态机、操作日志审计。',
      '交付规则 DSL 引擎与无代码配置中心（52+ 算子 / 20 模板 / 21 配置接口），客户可自行扩展合同类型与判定规则；把「模型觉得」换成「规则可查、结论可解释」，满足合同场景对确定性与可追责的要求。',
    ],
    stack: ['Spring Boot 3', 'Vue3', 'Dify', 'Java 规则引擎', 'MySQL / Redis', 'SSE'],
  },
  {
    name: '基于 Mamba 的多模态 MRI 脑肿瘤分割方法轻量化设计与实现',
    tag: '本科毕业设计 · 在研 · 模型设计 · 消融实验',
    period: '2026.07 – 2027.04',
    slug: 'lite-mamba',
    points: [
      'SegMamba 分割精度够高，但参数量大、部署成本高，临床设备跑不动；课题是在精度不明显掉的前提下把模型压下来。设计 MHLS-Net：MAS 模块对四模态做自适应加权融合，HLMCB 把轻量卷积和 Mamba 长距离建模合到一起，AGD 在解码端筛掉跳跃连接带进来的背景噪声，输出 WT / TC / ET 三区域；在 A800 集群跑了 16 组对照与消融。',
      'Lite-Mamba w=0.75 参数量 67.7M → 10.9M（↓83.9%）、算力 ↓86.5%，Dice 0.879 只掉 0.97pt，HD95 4.73 反而优于基线 4.92；配套建立 Dice / HD95 / 参数量 / FLOPs / FPS / 显存六维评价体系，把「精度—体积—时延」的取舍变成可比较的表。',
    ],
    stack: ['PyTorch', 'MONAI', 'Mamba', 'BraTS', 'A800'],
  },
  {
    name: 'AI 医学影像平台与大模型推理服务优化',
    tag: '独立负责 · 已开源 · 全栈 · AI Infra',
    period: '2026',
    link: 'https://github.com/beishengI/Lite-Mamba-Visualization',
    points: [
      '影像 AI 解读要用多模态大模型，调外部 API 有合规和成本顾虑，而集群 GPU 配额 14 天一轮、服务很难长期挂着。在单卡 A800 私有化部署 Qwen3-VL-32B + BGE-M3，对外提供 OpenAI 兼容 API 和 SSE 流式，业务侧不用改一行代码；自研请求级遥测逐条记录时延、token、GPU、显存共 171 条，并在 H800 和昇腾 910B 做完量化加速；配套 FastAPI + Vue3 平台支持 .nii.gz 在线推理、三视图浏览与报告导出。',
      '实测非流式端到端 2.5–9.4s、Embedding 18–190ms，显存约 70GB / 80GB。据此定位到吞吐是短板，给出三条优化路径：vLLM 的 PagedAttention 与 continuous batching、量化腾出 KV Cache、prefix caching；也因此对模型能力、时延、成本、合规的取舍有了可量化的判断依据。',
    ],
    stack: ['FastAPI', 'Vue3', 'TypeScript', 'ECharts', 'Qwen3-VL-32B', 'BGE-M3', 'vLLM', 'A800 / H800 / 昇腾 910B'],
  },
];

export const resumePublication = {
  title: '多模态大模型生成健康科普短视频的自动评价模型',
  venue: 'DMI 2026 国际会议 · 第三作者',
  publisher: 'FAIA / IOS Press',
  status: '已登刊',
};

export const resumeSkills: { label: string; items: string[] }[] = [
  {
    label: '产品与交付',
    items: ['需求调研与访谈', '需求分类与优先级', 'PRD / 操作手册 / 培训手册 / 测试报告', '流程图与结构化表达（XMind / Visio / ProcessOn）', '竞品调研', 'AI 效果指标设计', '人机协同与兜底'],
  },
  {
    label: 'AI 技术与推理',
    items: ['Prompt 工程', 'RAG 知识库', 'Agent 编排', '多模态交互', '能力边界与时延 / 成本 / 合规权衡', 'vLLM', '量化 / KV Cache / PagedAttention', 'continuous batching'],
  },
  {
    label: '工程与数据',
    items: ['Python（FastAPI）', 'Java（Spring Boot 3）', 'TypeScript', 'Vue3', 'SQL / 数据分析', 'ECharts', '低代码平台（表单引擎）', 'Git / Docker / Linux'],
  },
  {
    label: '行业系统',
    items: ['HIS / EMR / LIS / PACS / CIS', 'ERP / MOM / MES', 'WMS / QMS / SRM'],
  },
  {
    label: '证书',
    items: ['CET-4', 'Python 计算机二级', '工业互联网平台开发工程师（初级）', 'Prompt 工程认证'],
  },
];

export const resumeEducation = {
  school: '湖北医药学院',
  major: '智能医学工程（医学 + 计算机交叉）· 本科（2027 届）',
  period: '2023.09 – 2027.06',
  highlight: '核心课程：Python 程序设计、Web 开发技术及应用、机器学习及应用、数据挖掘、大数据关键技术、数据库系统原理；公卫院新媒体技术部负责人；连续获得奖学金与优秀学生干部。',
  courses: [
    'Python 程序设计',
    'Web 开发技术及应用',
    '机器学习及应用',
    '数据挖掘',
    '大数据关键技术',
    '数据库系统原理',
  ],
};

export const resumeHonors = [
  '国家奖学金（全国普通本专科生前 0.2%）',
  '国家励志奖学金 ×2',
  '校特等奖学金（全校前 0.5%）',
  '优秀学生干部',
  '2026 全国 4C Web 开发挑战赛 · 国家三等奖',
  '全国大学生软件测试大赛 · 国赛三等奖',
  '全国大学生数学建模竞赛 · 省赛二等奖',
  '蓝桥杯（Python 赛道）· 省赛三等奖',
];

export const resumeCertificates = ['CET-4', 'Python 计算机二级', '工业互联网平台开发工程师（初级）', 'Prompt 工程认证'];

export const resumeSummary =
  '医学 + 计算机双背景，2 段 AI 实习。2026.11 起在福鑫数科参与三条已上线医疗 AI 产品线（生成式电子病历、病历内涵质控、智能预问诊）的需求调研、PRD、测试验收与现场上线；此前在引力云 0→1 落地合同预审智能体，并驻场完成 92 张表 / 6.9 万条数据的出租车平台迁移与追溯 MES。能全栈开发、驻场交付，也能训模型、调推理服务。';
