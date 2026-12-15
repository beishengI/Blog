# 2026-12-15 · 视效 / 个性化 / 性能优化交接

> **第二轮更新（同日 21:20 左右）**：同日稍后的第二轮已完成「8 张 16:9 封面补全 + CaseDeck 交互重构 + 五章判读影院 + 共享元素转场」，见 [2026-12-15-covers-and-case-deck.md](./2026-12-15-covers-and-case-deck.md)。本文是**第一轮**的交接记录；其中「DataPlate 当封面」「影院 500vh」「9 tab hero」「接触印样」「构建数字 111.27 / 32.37」等已按第二轮更新，覆盖关系以第二轮文档为准。

> 范围：在当前未提交工作树上继续迭代，未做 git commit / 部署。基线数据来自 `.verify/audit-perf.md`（修改前构建）；对照数据由本轮 `.verify/verify-perf.cjs` 在本机 preview 上测得，属于单次/小样本，绝对值受 SwiftShader 与无头浏览器波动影响。

## 1. 视觉与创意

- **数据板 / DATA PLATE（第一轮；第二轮已由正式封面取代）**：当时没有截图证据的项目先用 `work.metrics` 的真实数字做灯箱封面。第二轮已补齐 8 张 16:9 封面；`DataPlate` 仅保留为无图 / 加载失败 fallback。文件：`src/components/report/DataPlate.tsx`、`src/showcase/CaseDeck.tsx`、`src/pages/WorkPage.tsx`。
- **作者批注**：首页证据带 / 检查所见 / 扫描协议 / 文献索引 / 报告签发与 /work 页头加入手写「北省批注」，让报告有作者在场感。组件：`AuthorNote`（`src/components/report/primitives.tsx`）。
- **读者回执 / READER'S SLIP**：首页签发区之后的可互动回执；点击「在此盖章」落一枚「已阅」章，日期与回执号只存 localStorage（`bs-reader-slip-v1`），支持擦掉重盖；开启界面声音时有一记纸面落印声。`src/components/report/ReaderSlip.tsx`、`src/utils/sound.ts`。
- **手机首屏海报重做**：75s 版的旧海报仍写 `BS-2026-10 / 60S`；已用 `video/report-journey/poster.html` 重新渲染 `BS-2026-12 / 75S / 1600×900 / 24FPS / 中英字幕`，更新 `public/showcase/poster.webp`（56KB）与 `poster.jpg`。手机海报 overlay 改为底部渐隐 + 实心播放键 + 两行清晰文案。
- **影院补全（第一轮）**：4 张空封面换成数据板。第二轮已将影院重做为五章判读（不再重复 7 张项目卡），资料板退为 fallback。
- **右侧报告导轨（ReportRail）**：在 hero 灯箱与影院（满幅暗场）进入视口时收起，不再遮挡影像（原先最大遮 52px）；离开后自动恢复。
- **/wiki 目录**：每行新增图谱读数（入链 / 出链 / degree 条），右半页不再空白；手机端标题在「知识库，」后显式断行，避免「图谱」孤行。
- **刊物接缝**：/posts 眉标补「读片报告附册 / SUPPLEMENT」，刊头日期更新为 2026.12。
- **对比度**：`--muted` 4.10→5.20（paper）；`--amber` 2.77→5.39；`--jade` 4.71→5.24；石墨灯箱内次级文字改用 `--muted-on-dark`；图谱 `--p-dim/--p-faint` 提升；`.prose` 暗底代码块换用暗色语法盘（不再用 github 亮色 token）。`src/styles/design/tokens.css`、`report.css`。

## 2. 加载与运行性能

- **按路由拆 CSS**：`posts-editorial.css`（42.8KB raw）与 `article-editorial.css`（25.6KB raw）随 /posts、/posts/:id 懒加载；初始 CSS gzip 约 41.0→32.37 KiB。
- **拆作品详情数据**：`works.ts` 保留摘要（约 18KB→8KB），问题/方案/决策/取舍/回放/来源移入 `work-details.ts`（约 26KB）；仅 /work/:slug 按需加载。原数据深度等值校验通过。
- **ChapterCinema 按需挂载**：首屏不加载其 chunk；桌面先按同一 `CINEMA_PIN_VH` 占位（第一轮 500vh；第二轮改为 320vh）滚近再挂载；手机进入时加载。
- **全高加载回退**：懒路由 chunk 到达前，`.page-loading` 占满视口，页脚不再被顶进视口——CLS 从 /wiki 0.34、/posts 0.33、移动 0.42 降到 <0.001。
- **首屏启动**：index.html 内联主题（防深色闪白）与移动端 LCP 海报预载（`fetchpriority=high`）；`page-enter` 从 0.5s opacity 改为 0.22s 仅位移；主题色 meta 随模式更新。
- **站内预取**：`route-preload.ts` 供 `lazy()` 与悬停/聚焦/触摸预取共用；桌面空闲时低速预热 5 条主链路，粗指针/省流量不预取；实测悬停后点 /wiki 的 H1 更快（单次 455ms vs 533ms，本地小样本）。
- **知识图谱**：粗指针默认静态（「节律」可手动开）；关闭节律时停止 rAF 循环；建图延后到下一个任务（首屏 PageHead 先上屏）；40 节点仍可键盘巡片。
- **构建结果（第一轮；第二轮终值见新文档 §5）**：入口 JS 118.49→111.27 KiB gzip（-7.22）；CSS 41.0→32.37 KiB gzip（-8.62）；初始 JS+CSS 合计约 159.5→143.6 KiB（-15.9 KiB / -10%）。第二轮终值为入口 JS 113.12、CSS 36.02、合计约 149.1 KiB（含 CaseDeck / 五章判读的新成本，仍低于旧基线）。`npm run build` PASS，bundle 预算未刷新（仍用旧上限）。
- **Web Vitals（本机无头 Chrome，最终构建）**：CLS 关键路由均 ≤0.0007；桌面 /wiki LCP 约 1.10s（基线 1.21s）、/posts 0.75s（基线 1.30s）；移动 4×CPU+slow4G 首页 LCP 约 4.06s（基线中位 5.36s）。移动 wiki/article 仍主要受 SPA 渲染 / 4×CPU 限制，LCP 未见稳定大幅改善；若继续压，可考虑 lazy KnowledgeGraph（需精确占位防 CLS）或 SSR/SSG。

## 3. 无障碍与交互修复

- 命令面板：option 改 `tabIndex=-1`（combobox/activedescendant 模式）；Tab 只在输入框与关闭钮间循环；Enter 仅在输入框执行选中项，不再误触隐藏选项。
- 搜索抽屉：焦点陷阱；Esc / 收回后把焦点还给「检索」按钮；打开时背景语义按 modal dialog。
- 移动菜单：补 dialog 语义；从菜单打开调阅面板后，Esc 焦点回到「目录」按钮。
- 知识图谱：roving tabindex（图内只占 1 个 Tab 站）；方向键巡片；`aria-pressed` 同步选中；Esc 取消锁定；透明命中圆扩大节点命中区。
- 焦点可见：输入框/文本域/选择框 `:focus-visible` 2px 朱红轮廓；搜索框底部线变红。
- 触屏目标：顶栏检索/目录 18×41→44×44；菜单文字钮 ≥44 高；搜索关钮/命令关钮 ≥44；图谱移动端 tabs / mini / zoom / chip 高 44；移动端图谱坐标隐藏。
- 404：缺失 wiki / post 分支补 `noindex`；新增 `public/favicon.ico` 消除 PDF 查看器的 favicon 404。
- 标题层级：无改；`/`、`/wiki`、`/tags` 仍按原结构（h1→h3），属已知非阻断项。

## 4. 验证

- `npm run build`：通过（含 gen:rss / gen:graph / tsc / vite build / check-bundle）。
- `npm run check`：content OK（8 works / 7 projects / 4 resume projects / 40 wiki slugs）；privacy OK。
- Playwright 全路由 crawl（68 条桌面路由、15 条移动路由）：console error / pageerror 0；无横向溢出（320 / 390 复测亦 0）。
- 键盘 QA：命令面板 Tab/Enter、搜索陷阱+归还、图谱方向键 / Enter / Esc、菜单→面板焦点归还、回执持久化、减动效均通过。
- 最终 QA 脚本保存在 `.verify/`（`crawl.cjs`、`qa-a11y.cjs`、`qa-misc1.cjs`、`qa-misc2.cjs`、`verify-perf.cjs` 等；该目录 gitignore）。

## 5. 未做 / 下一步

- 未改动管理台数据形制、评论组件、既有 PDF 内容、旧 20 套布局（已退役）。
- 未在真机 / 低端安卓上测 INP；移动 wiki / article 首屏仍可继续用「图谱按需加载」或预渲染降低。
- 本机已有另一个会话留下的未提交改动，仍保留原样；本轮改动未提交、未部署。

## 6. 交付截图

均为最终构建的本地 preview（1440×1000 / 390×844@2x）实拍：

- `docs/design/screenshots/2026-12-15-home-desktop.png` — 首页首屏（无遮挡）
- `docs/design/screenshots/2026-12-15-evidence-note.png` — 证据带 + 北省批注
- `docs/design/screenshots/2026-12-15-cinema-dataplate.png` — 第一轮影院 Qwen3 数据板（第二轮已被 `-r2-cinema-*.png` 取代）
- `docs/design/screenshots/2026-12-15-reader-slip.png` — 读者回执 / 已阅章
- `docs/design/screenshots/2026-12-15-wiki-desktop.png`、`2026-12-15-wiki-index.png` — 知识图谱与带度数的目录
- `docs/design/screenshots/2026-12-15-home-mobile.png`、`2026-12-15-cinema-mobile.png` — 第一轮手机首屏与手机数据板（第二轮见 `-r2-mobile-*.png`）
