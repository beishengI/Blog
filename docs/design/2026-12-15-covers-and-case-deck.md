# 2026-12-15 · 补全图 + CaseDeck 交互重构（第二轮）

> 范围：在当前未提交工作树上继续迭代；未 commit、未部署。上一轮（视效 / 个性化 / 性能）见 [2026-12-15-visual-performance-pass.md](./2026-12-15-visual-performance-pass.md)，本轮覆盖其中与封面、首页作品入口、影院相关的部分。

## 1. 这一轮解决什么

用户要求：补全项目图 + 重构交互呈现，并参考国内外产品经理个人主页 / 作品集的展示方式。
本轮做了三件事：**把 8 件作品的图全部补成 16:9 的「证据封面」；把首页三套重复入口收敛成「Hero 两件签名 + CaseDeck 七项索引 + Cinema 五章判读」；用共享元素转场把 CaseDeck 的封面连接到作品详情。** 保留「读片报告」的母题，不改成常见的 bento / 大图墙作品集模板。

---

## 2. 补全图：8 张 16:9 项目封面

`works` 的 `evidence[0]` 全部换成 16:9 raster 封面（无图时仍由 `DataPlate` 兜底）。所有封面 1600×900、WebP；截图 / 版式源文件在 `docs/design/project-covers/`。

| 作品 | 封面文件 | 画面内容 | 依据 | 大小 |
|---|---|---|---|---:|
| P-01 合同预审 | `contract-report.webp` | 原有智能合同预审报告 UI（1600×900） | 设计稿 | 84 KB |
| P-02 Lite-Mamba | `lite-mamba-study.webp` | 医学影像研究版式：−83.9% / −86.5% / Dice 0.879，内嵌真实 BraTS 三联图 | 简历 PDF、16 组对照、BraTS2023 公开数据集 | 54 KB |
| P-03 Qwen3 | `qwen3-service-trace.webp` | 412ms TTFT +「从请求到账本」4 步 trace：API → SSE → PerformanceMonitor → watchdog | 简历 PDF / 项目记录 / qwen3-VL-32B.txt | 58 KB |
| P-04 超力 MES | `mes-system-trace.webp` | 主链路、18 工位 / 19 道工序、160.3 万 PLC 采集行；内嵌脱敏后的生产实测界面 | MES 功能清单、表治理报告、生产实测 | 111 KB |
| P-05 出租车平台 | `taxi-migration-map.webp` | 92 张表 / 6.9 万条 / 5.1G 的 BEFORE→AFTER、4 步迁移管线、88 表 src_only=0、0 丢失 | 简历 PDF / 迁移对账记录 | 119 KB |
| P-06 UnionPlore | `unionplore-platform-map.webp` | 若依二开底座 + 课程 / Netty 弹幕 / Gitea / 聚合四个模块，4C 国三 | 简历 PDF、4C Code-Wiki、pom / package | 124 KB |
| P-07 SCP 取数 | `scp-collection-flow.webp` | 4 账号 × 5 切片网格、Dify 总控 → RPA 串行 → oracle 硬判据；66 测试 / 14 ADR | MVP 方案 v2、CODEBUDDY.md | 55 KB |
| P-08 LLM Wiki | `llm-wiki-lightbox.webp` | 本站 `/wiki` 实拍：40 篇 / 162 条互链的灯光图谱 | 本站实拍（1600×900） | 70 KB |

- **统一版式语言**：报告页眉 `P-0x / 检查所见 · STUDY REPORT`、版次 `BS-2026-12`、大号衬线数字、等宽技术注脚、朱红 / 琥珀 / 灰绿 / 石墨纸色；Qwen3 / Lite-Mamba / SCP 为暗底遥测灯箱，出租车 / MES / UnionPlore 为纸底数据卷宗，LLM Wiki 为实拍。
- **不伪造证据**：新增 6 张为「示意图 / 证据地图」；图内数据全部来自已有简历 / 项目记录 / 公开数据集，并在封面下沿注明来源与脱敏边界。412ms 在 CaseDeck 与 Cinema 标「待复核」；UnionPlore 写「参赛作品 · 团队分工待确认」；SCP 标「Phase 1 · 合成数据」；MES 用的是已裁平台标识、已马赛克的实测界面。没有新增任何指标或经历。
- **文件体积**：新增 7 张 WebP（不含原有合同报告）共约 577 KB。除 CaseDeck 当前展示的 1 张封面（eager，约 84KB）外，其余封面与影院底片按需 lazy / 低透明度加载；首屏 JS 只增加约 1.8 KiB gzip（见 §5）。
- **可复现**：`npm run gen:covers` → `scripts/render-project-covers.mjs`，用 Playwright 把 `docs/design/project-covers/*.html` 渲染为 1600×900 PNG 再转 WebP；LLM Wiki 封面是 `/wiki` 页面实拍，不用此脚本。`DataPlate` 保留为加载失败 / 无图时的 fallback。
- 封面总览：`docs/design/screenshots/2026-12-15-r2-cover-plates.png`。

---

## 3. 交互重构

### 3.1 HeroViewer：9 个 tab → 2 个「签名检查项」

- 只留 **W-00 体切片 / WEBGL** 与 **P-00 介绍片**；7 个项目移交给下方 CaseDeck，Hero 重新成为舞台而不是目录。旧版 1440 下 9 tab 的 `scrollWidth 1115 / clientWidth 606`，只完整看见 5 个 + 半截 1 个；现在 1440 / 390 / 320 溢出均为 0。
- tab 高 40→44px，字号 9→10px；编号只在 tab 内出现一次（`W-00 体切片 / WEBGL`、`P-00 介绍片`）；右端补 `SIGNATURE / 读片台 · W-00 + P-00` 出版注记。
- 保留原键盘语义（←/→/Home/End、roving focus、焦点留在 tab）；桌面默认体切片，触屏 / 减动效 / 无 WebGL 默认介绍片。

### 3.2 CaseDeck：取代 PlateStrip 的「检查项切换台」

`src/showcase/CaseDeck.tsx` + `src/styles/design/case-deck.css`。首页只保留这一套 7 项完整索引，不是叠加在旧接触印样上。

- **结构**：左侧 7 行检查项索引（P-01→P-07，按卷宗编号排列；lede 同步改为「按卷宗编号逐件调阅」），右侧 16:9 大封面 + 状态 / 能力段 / 周期 + 标题 + tagline + 我的角色 + 3 个读数 + 技术栈 + 上一件 / 下一件 / 调阅卷宗。
- **桌面 hover**：140ms intent 延迟；`pointerleave` 取消未触发的切换；选中后保持，不回弹。快速扫过不会把 7 张底片翻完。**hover 切片只做轻量淡入**（`is-quiet` 关闭 sweep / 位移动画），点击或键盘才播完整「灯箱换片」动效与声音。
- **焦点一致**：若焦点原本在 CaseDeck 里，hover 选中后同步把焦点移到 hovered tab（`preventScroll` 语义）；焦点不在 deck 时不抢焦点。实测：focus 在 P-01 时 hover 到 P-03，60ms 仍未切，200ms 后 active=2、focus 在 P-03。
- **键盘 / ARIA**：`role=tablist` + roving tabindex + `aria-selected` / `aria-controls` / `aria-labelledby`；←/→/↑/↓/Home/End 自动激活并移动焦点；`aria-orientation` 随断点在 vertical（≥900）与 horizontal（<900）间切换；读屏 live region 移到 keyed stage 外，只在 click / 键盘 / 前后按钮切片时更新，hover 不反复播报。
- **窄屏**：390px 下索引为横向滑动条（358 / 876px），新增「← 左右滑动查看 7 项索引，点选即换片 →」可见提示 + 当前项自动滚到中间；触控 step 44×44、CTA 44 高；不增加会与页面纵向滚动打架的舞台滑动手势。
- **可信度补回**：每个指标下方可见 `来源 · 简历 PDF / 项目记录 · 待复核 / MES 项目文档 …`，完整来源保留在 `title` 与 `aria-label`；Qwen3 的 TTFT 以琥珀色「待复核」标出；补上 `work.role` 一行；标题、封面、CTA 的 `aria-label` 都带项目名。
- **稳定不抖**：按 320→1440 实测的最高信息区，为 `.case-deck__info` 设置分段 `min-height`；循环 7 项后，1440 / 1024 / 900 / 768 / 640 / 480 / 390 / 360 / 320 的 stage 高度分别恒为 799 / 708 / 644 / 659 / 665 / 618 / 623 / 681 / 658px，切换位移 0。
- **加载 / 失败**：CaseDeck 当前封面 `loading="eager"`（只加载当前 1 张），可见性不再依赖 React `onLoad`（改 CSS 入场动画，避免线上 CDN 缓存命中时 load 早于监听器导致黑图）；`onError` 切回 `DataPlate`（拦截 Qwen 封面请求实测：img 0，data-plate 1，标题仍正确）。
- 首次加载只显示 P-01；仍未做 URL 状态持久化 / 分享选中项（可选 P2，未做）。

### 3.3 封面 → 作品详情：共享元素跨页转场

- `WorkDetailPage` 在 header 之下新增 16:9 `work-cover` 封面灯箱（原先详情页没有封面）；证据网格改为不重复展示这张封面（SectionMark 计数同步为剩余条数）。
- 用原生 View Transitions 给 CaseDeck 当前封面与详情封面同一个 `view-transition-name: case-plate`；从 CaseDeck 点封面 / 标题 / CTA 进入详情时由浏览器补间；返回时可逆。转场期间确认出现 `::view-transition-group(case-plate)`；无 API 或 `prefers-reduced-motion` 时直接切换。
- 不把整页都做成夸张特效：只有 #main 原有 fade，加上这唯一一处共享元素；内容、键盘焦点与历史回退保持可用。

### 3.4 ChapterCinema：从「第二套 7 张项目卡」改成「五章判读」

- 审计发现旧影院 7 张项目卡与 CaseDeck **100% 重复**，且 pin 占 500vh（1440×900 下 4500px，首页 39%）。本轮把 `cine-panel__works` 的 7 张完整卡移除，**不再在首页重复第二套作品卡**。
- 每章保留原章节标题与 lede，新增：一句「本章判读」大字号判决 + 4 个本章关键读数（带 × / 单位 / 待复核）+ 至多 2 个原文卷宗入口（`P-02 Lite-Mamba 调阅卷宗 →`）。7 张卡 → 5 条章注；五章内容分别从既有事实中摘取（−83.9% / 16 组；412ms / 32B / 171 条；100% / 66 / 14 / 4×5；67 项 / 18 工位 / 国三 / 8 篇；92 / 88 / 0 / 3 个月）。
- 背景只留一张对应章节的低透明度底片（`cine-verdict__ghost`，灰度、渐隐遮罩），不是卡片；平板及减动效、手机退回普通文档流并隐藏底片。
- `CINEMA_PIN_VH`：**500vh → 320vh**（`5 × 58 + 30`）；1440×900 下 4500 → 2880px，首页占比 39% → 29%，页面高度 11443 → 9935px。
- 修掉一处旧的边界 bug：active 章节取「最近中心」并在中点 tie 时归后一章，避免页内导航后 counter 比内容慢一章；并补 `aria-label` 的「跳过影院 ↓」、每章 `↑ 回看 7 项索引` 与 `scroll-margin-top`；topbar 恢复 `--gutter` 内边距，1024 宽不再贴边切掉 counter。

### 3.5 其他

- `SelectedWorks` 的 lede 改为「按卷宗编号逐件调阅：七件作品，七次把问题做到交付。」，与实际索引顺序一致。
- 旧 `StudyPlate` / 项目 tabs / PlateStrip 代码移除；`ChapterCinema` chunk 仍懒挂载，大小 5.69 kB（gzip 2.21）。
- 未做（调研后主动放弃）：全站 design/dev 模式 switch、启动序列 preloader、3D gallery、自动轮播、跟手自定义光标。它们会增加成本却不提升「先判断值不值得看」；本轮只借交互结构。
- 未改：`/work` 分组列表本身（只换新封面）、管理台、评论、既有数据。

---

## 4. 调研：这些结构从哪里来（借鉴而非照搬）

参考对象与落到本轮的具体动作：

| 参考 | 借来的结构 | 本轮动作 |
|---|---|---|
| [Product School · PM portfolio examples](https://productschool.com/blog/career-development/product-management-portfolio-examples) | highlights reel + portfolio tab、数据 / 指标 / 过程物、不把作品集写成 CV | Hero 只留 2 件「精选」；CaseDeck 每项先给 3 个带出处的读数与 role；详见不堆在首页。 |
| [Codrops · Designing Against the Gallery](https://tympanus.net/codrops/2026/05/02/designing-against-the-gallery-a-two-year-journey-to-a-layered-portfolio-experience/) | 先做 list system；点开前就能判断值不值得看；hover 有轻微延迟；不要等权大图墙 | CaseDeck 的左索引 + 右所见；140ms intent；70% 的屏幕给当前一件而不是 7 张同权卡。 |
| [Codrops · Goodgrowth](https://tympanus.net/codrops/2026/08/27/goodgrowth-boot-sequences-spinning-discs-and-the-art-of-the-portfolio/) | 转场有进度、可跳过、有 idling 窗口；一次一步 | Cinema 保留 5 章进度与 counter；加「跳过影院」；章节 nav 可跳；不做启动序列。 |
| [Cyd Stumpel · Codrops interview](https://tympanus.net/codrops/2026/06/17/always-building-always-learning-cyd-stumpels-journey-through-the-modern-web/) + [motion 长文](https://cydstumpel.nl/how-i-turn-static-designs-into-rich-experiences/) | 共享元素转场可逆、有降级；motion 先问「引导 / 澄清 / 好玩」；CSS 过渡 graceful degradation | 封面 → 详情的 `case-plate` 共享元素；CaseDeck quiet hover；`prefers-reduced-motion` 全程可降级。 |
| [Awwwards · Emilian](https://www.awwwards.com/sites/emilian-creative-developer) | 同一内容的设计 / 开发两种视角、cursor 叙事 | 看过，**没有采用**：全站模式切换成本高且与读片语言分散；只保留其「同一内容换视角」的思路在详情页的封面 ↔ 证据上。 |
| [idealclover.top](https://idealclover.top/) | 一句人格 + 清晰频道 + 少量数字证明 | 已有的 Hero 人格句 / 频道出口不重做；CaseDeck 复用真实数字而非 follower 数。 |
| [jinxuanmu · About](https://jinxuanmu.github.io/about/?lang=en) | 第一人称叙事、状态可分享 | 已有 About 不动；CaseDeck 的选中项 URL 持久化留作 P2。 |
| [lijiaqi-AI-Product-Manager · GitHub 作品集](https://github.com/lijiaqi-AI-Product-Manager) | 前阿里 / 飞猪 C 端 AI PM：Selected work 表格 + 代表性经历 + 角色与结果并排 | 学「先列作品、再讲经历」的信息层级；首页信息顺序改为作品索引（CaseDeck）先于能力叙述（五章判读）。 |
| [Andrew Li · personal_website PRD](https://raw.githubusercontent.com/AndrewLi0612/personal_website/main/docs/PRD.md) | One slide, one idea；minimal navigation；content before decoration；hover-only 信息必须有 tap 版本 | 9→2 hero；删掉重复项目 tab；CaseDeck 每屏一个主案例；手机提示与按钮替代 hover 信息。 |
| [WCAG 2.2 SC 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)、[WAI-ARIA Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | hover 可预期 / 可消失；tabs roving focus、orientation 与布局一致 | 140ms intent + focus 同步、不抢外部焦点、`aria-orientation` 动态切换、live region 移出 keyed。 |

完整调研纪要（含每条反模式、验收项与初版实测）在 `.verify/interaction-research.md`（该目录被 gitignore，随本轮 QA 留在本地）。

---

## 5. 验证结果

- **构建**：`npm run build` PASS（gen:rss / gen:graph / tsc / vite build / check-bundle）。首屏 JS gzip **113.12 KiB**（基线 118.49，仍 PASS；上一轮 111.27）；CSS gzip **36.02 KiB**（上一轮 32.37，新增 CaseDeck / Cinema verdict 样式）；初始 JS+CSS 约 **149.1 KiB**（上一轮 143.6；旧基线 159.5，仍低约 10.4 KiB）。bundle baseline 未刷新。
- **内容 / 隐私**：`npm run check` OK（8 works / 7 projects / 4 resume projects / 40 wiki slugs；privacy 结构检查 OK）。
- **全站 crawl**（`.verify/crawl.cjs`，68 桌面路由 + 15 移动路由）：console error / pageerror 0，overflow 0，缺 H1 0。
- **CaseDeck**：7 项循环高度恒定（见 §3.2）；hover intent 60ms 未切 / 200ms 切换 + focus 同步；ArrowDown / End / Home、roving tabindex、动态 orientation OK；待复核来源可见；封面失败回退 DataPlate OK；减动效下 stage animation / sweep 关闭、无平滑滚动 / 无 ghost；深色主题截图正常。
- **共享元素**：点击 CaseDeck → /work/qwen3-inference，转场期间 `::view-transition-group(case-plate)` 存在；新页 header 标题与封面正确，无 pageerror。
- **影院**：1440×1000 / 1440×900 / 1280×720 / 1024×768 逐章验证，counter / active nav 与当前面板一致，panel 无裁切（`scrollHeight == clientHeight`）；手机 390 / 320 无横向溢出，pin 自动退回文档流。
- **性能（本机无头 Chrome，最终构建）**：CLS `/` 0.0007、`/wiki` 0.0004、`/posts` 0、文章 0；mobile `/` 0（CLS）；desktop `/` LCP 1424ms（LCP 元素为 hero 文字），`/wiki` 1056ms，`/posts` 752ms；mobile home LCP 3868ms（4×CPU + slow4G，单次）。整体未因新封面 / 新交互出现 CLS 回退。
- **页面指标**：1440×900 首页 11443 → **9935px**（-13%）；Cinema 4500 → **2880px**（39% → 29%）；首页 `/work/*` 链接 31 → **27**（390：38 → **34**）；Hero tabs 9 → **2**（溢出 0）；CaseDeck 滚动高度全断点稳定。
- **回归**：`.verify/qa-a11y.cjs` 旧的焦点陷阱 / 搜索焦点归还 / 图谱键盘 / noindex 项仍全部通过。

## 6. 交付文件

- 组件 / 样式：`src/showcase/CaseDeck.tsx`、`src/styles/design/case-deck.css`、`src/showcase/ChapterCinema.tsx`、`src/showcase/parts.tsx`、`src/showcase/sections.tsx`、`src/pages/WorkDetailPage.tsx`、`src/data/chapters.ts`、`src/data/works.ts`、`src/styles/design/report.css`、`src/styles/design/interactive.css`。
- 封面源稿：`docs/design/project-covers/`（6 份 HTML + `cover-base.css` + README）；渲染脚本 `scripts/render-project-covers.mjs`；`package.json` 增 `gen:covers`。
- 新资产：`public/showcase/projects/{lite-mamba-study,mes-system-trace,qwen3-service-trace,taxi-migration-map,unionplore-platform-map,scp-collection-flow,llm-wiki-lightbox}.webp`。
- 文档：本文、[project-covers/README.md](./project-covers/README.md)、更新后的 [asset-ledger.md](../asset-ledger.md)。
- 截图（均为最终构建本地 preview 实拍，1440×1000 或 390×844@2x）：
  - `docs/design/screenshots/2026-12-15-r2-home-top.png` — 两 tab 的 Hero
  - `docs/design/screenshots/2026-12-15-r2-case-deck-contract.png`、`...-qwen3.png`、`...-taxi.png`、`...-unionplore.png`、`...-scp.png` — CaseDeck 五种状态
  - `docs/design/screenshots/2026-12-15-r2-work-cover-qwen3.png` — 作品详情封面灯箱
  - `docs/design/screenshots/2026-12-15-r2-work-list.png` — /work 新封面
  - `docs/design/screenshots/2026-12-15-r2-cinema-01.png` … `-05.png` — 五章判读
  - `docs/design/screenshots/2026-12-15-r2-mobile-home.png`、`...-mobile-case-deck.png`、`...-mobile-cinema.png`
  - `docs/design/screenshots/2026-12-15-r2-cover-plates.png` — 8 张封面总览

## 7. 仍待确认 / 未做

- 已 commit、已部署：源码在 `main`，构建产物在 `gh-pages`（见 §8）。
- 4C 团队分工、412ms 的最终复核、客户可具名范围仍按 `docs/pending-confirmations.md` 的默认口径展示；本轮未新增任何对外承诺。
- CaseDeck 的选中项尚未写进 URL（刷新回 P-01）；可选 P2。
- 影院仍是 pinned scroll（从 500vh 缩到 320vh）；若下一步要再压首页长度，可再缩短或改成静态五章。
- 旧 `scripts/qa-*.cjs` 中有若干针对 5173 与旧 PlateStrip / 旧影院卡片的历史脚本；本轮新增的验证脚本在 `.verify/`（gitignore），没有把它们伪装成全部重跑。
- LLM Wiki 封面为 `/wiki` 实拍，未走 `gen:covers`；截图中包含站点计时，属真实界面。

## 8. 部署与线上复测（2026-12-15 21:40–22:10）

- 按用户「部署推送」确认：全部源码 / 文档 / 资产（169 files）提交为 `0f117cd` 并推送到 `main`；`npm run deploy:pages` 把 `/Blog/` base 的 `dist/`（含 `404.html`、`.nojekyll`）推送到 `gh-pages`（`3db56eb`，首次部署）。
- 线上首测发现一处真实线上 bug：CaseDeck 当前封面在 GitHub Pages/CDN 命中缓存时停在 `opacity:0` 黑框（图片已有 `naturalWidth`，但 React `onLoad` 没来得及追加 `is-loaded`）。修复为**当前封面 `loading="eager"` + CSS 入场动画**，可见性不再依赖 onLoad；`onError` 仍回退 `DataPlate`。修复提交 `94b1cd8`，重新部署 `gh-pages` 到 `3a7d0ee`。线上 HTML 已引用新构建 `assets/index-CS4_F8Q3.js` / `index-CU4APp6P.css`。
- 部署流程：`git push origin main` → `npm run deploy:pages`（`build:pages` + 孤儿仓库强推 `gh-pages` + Pages API 检查）；Pages 已存在，脚本跳过创建；远端 branches：`main = 94b1cd8…`（随后 docs 记录提交）、`gh-pages = 3a7d0ee…`。
- 线上验证：GitHub Pages 根 URL 200，HTML 为新构建；`/Blog/wiki`、`/Blog/work/qwen3-inference` 深链返回新版 404.html（SPA 壳），`/Blog/showcase/projects/*.webp` 均可取得 200；本机到 GitHub Pages 的传输偶发很慢（curl 2–6s，Chrome 下个别请求超时），所以线上视觉截图以本地最终构建 + HTML/资产哈希为准。
- 安全 / 隐私：全量 staged diff 扫描发现 `src/data/resume.ts` 顶注释残留完整手机号，已在提交前改为脱敏描述并复扫（不再匹配手机号 / token / private key）；`npm run check` PASS；`.workbuddy/` 本地记忆未入库。
