# 资产台账（公开版）

> 所有输出都在 `public/showcase/` 与 `public/`；客户原始截图不进入仓库，只保留裁剪/脱敏后的副本。  
> 公开台账使用代号，不在仓库写客户真实名称。

| 输出 | 来源（代号） | 处理 | 隐私标记 | 授权 |
|---|---|---|---|---|
| `public/portrait-halftone.webp` / `.jpg` | 用户提供 `Blog.jpeg` | 4:5 裁切 + 9px 半调网点 + 纸/墨双色 + 套准角 | 公开（用户提供） | 用户提供 |
| `public/avatar-800.jpg` | 同源旧头像 | 800×800 JPEG | 公开 | 用户提供 |
| `public/showcase/projects/contract-report.webp` | 合同预审报告 mockup | 1600×900，干净设计稿 | 无客户数据 | 设计稿 |
| `public/showcase/projects/lite-mamba.webp` | BraTS2023 可视化三联图 | 1600px WebP，公开数据集 | 公开数据集，引用 BraTS | 公开数据集 |
| `public/showcase/projects/mes-workbench.webp` | 制造企业 MES 载具工作台 | 裁掉品牌头/侧栏；1400×900 | 已裁剪，客户名不可见 | **待客户授权** |
| `public/showcase/projects/mes-trace-center.webp` | 制造企业追溯中心实测界面 | 840×584；平台标识已裁、序列号已马赛克 | 已脱敏 | **待客户授权** |
| `public/showcase/projects/taxi-architecture.svg` | 出租车低代码分层架构 | 替换企业名/城市名 | 已替换 | **待客户授权** |
| `public/showcase/projects/scp-architecture.svg` | SCP 取数架构图 | 无企业名；保留方法示意 | 仅示意 | **待客户授权** |
| `public/showcase/projects/qwen3-service-trace.webp` | 简历 PDF / 项目记录 / qwen3-VL-32B.txt（源稿 `docs/design/project-covers/qwen3-service-trace.html`） | 1600×900 WebP；遥测链路示意封面；412ms 标「待复核」 | 无客户数据 | 自生成 |
| `public/showcase/projects/lite-mamba-study.webp` | BraTS2023 公开数据集 / 16 组对照记录 / 原 `lite-mamba.webp`（源稿 `lite-mamba-study.html`） | 1600×900 WebP；医学影像研究版式，内嵌公开数据三联图 | 公开数据集，无患者身份信息 | 自生成 |
| `public/showcase/projects/mes-system-trace.webp` | 制造企业 MES 功能清单 / 表治理报告 / 已脱敏实测界面（源稿 `mes-system-trace.html`） | 1600×900 WebP；主链路与 18 工位示意，内嵌脱敏界面；客户名见案例页 | 界面已裁标 / 马赛克 | 自生成 |
| `public/showcase/projects/taxi-migration-map.webp` | 简历 PDF / 迁移对账记录（源稿 `taxi-migration-map.html`） | 1600×900 WebP；迁移账本与对账管线示意 | 汇总数字；客户数据脱敏 | 自生成 |
| `public/showcase/projects/unionplore-platform-map.webp` | 4C Code-Wiki / pom / package（源稿 `unionplore-platform-map.html`） | 1600×900 WebP；模块结构示意；写「参赛作品 · 团队分工待确认」 | 参赛作品，公开信息 | 自生成 |
| `public/showcase/projects/scp-collection-flow.webp` | SCP MVP 方案 v2 / CODEBUDDY.md（源稿 `scp-collection-flow.html`） | 1600×900 WebP；4 账号 × 5 切片与 oracle 链路示意 | Phase 1 合成数据，无客户数据 | 自生成 |
| `public/showcase/projects/llm-wiki-lightbox.webp` | 本站 `/wiki` 页面 1600×900 实拍 | WebP 70KB；40 篇 / 162 条互链的图谱灯箱 | 公开页面 | 自生成 |
| `public/showcase/poster.webp` / `poster.jpg` | `video/report-journey/poster.html`（75s 版） | 2400×1350 源稿 → 1600×900 WebP 56KB / JPEG 145KB；2026-12 版：BS-2026-12 / 75S / 1600×900 / 24FPS / 中英字幕 | 公开 | 自生成 |
| `public/showcase/og-cover.jpg` | 程序生成 | 1200×630 | 公开 | 自生成 |
| `public/resume/zhangdongdong-resume-2026-12.pdf` | 用户提供的《FDE全栈开发-张栋栋》一页简历 PDF（2026-12-14），经 `scripts/resume/fde-2026-12.html` 重建 | 1 页；电话脱敏为 153****3881；GPA/专业排名/单科分数移除；客户名匿名化（某市中医院 / 某省级直属医院 / 某石油研究所）；证件照换半调肖像；页脚附微信二维码；PDF 元数据重写 | 公开脱敏版 | 用户提供 |
| `public/resume/zhangdongdong-resume-2026-12-preview.webp` | 上述 PDF 第 1 页 1100px 渲染 | 1100×1557 WebP；用于 `/resume` 内嵌预览 | 公开脱敏版 | 用户提供 |
| `public/resume/zhangdongdong-resume-2026-10-preview.jpg` | 影片「一份报告的旅行」简历墙底图 | 1100×1557 JPEG；2026-10 脱敏版，已不再用于 `/resume` | 公开脱敏版 | 用户提供 |
| `public/resume/zhangdongdong-resume.pdf` | 网页 `/resume` 打印 | 页数随内容变化；电话脱敏；无 GPA；无客户名；作为「完整版」保留 | 公开脱敏版 | 用户授权 |
| `public/wechat-qr.png` | 用户提供的微信加好友二维码截图 | 裁掉昵称/头像与说明文字，只保留二维码 + 静区，600×600 PNG | 公开（用户提供） | 用户提供 |
| `public/favicon.svg` | 程序生成 BS 切片框 | — | 公开 | 自生成 |
| `public/showcase/profile-film.mp4` | HyperFrames 工程 `video/blog-intro` | 48.0s；1920×1080；H.264 + AAC；7.8MB；无旁白，纯音效设计 | 公开 | 已渲染 |

## 脱敏规则

- 客户名称、logo、项目代号、系统名：不出现在图片、SVG、字幕、旁白、页面文字、PDF。
- 人名、工号、手机号、车牌、身份证号、合同金额、单号、账号、IP：打码或裁掉。
- 证书：遮证书编号/身份证号；默认只展示脱敏缩略图或文字。
- 简历电话：只显示 `153****3881`；完整号码不进入源码/构建/公开 PDF。
- 简历公开版不展示 GPA / 排名 / 平均分，不使用证件照原件（以半调肖像替代）；带电话/GPA/证件照的原件只在面试材料中提供。
- 原始素材留在本地项目目录，不提交；`scripts/prepare-showcase-assets.py` 生成公开副本。

## 生成命令

```bash
python -X utf8 scripts/prepare-showcase-assets.py
python -X utf8 scripts/prepare-portrait.py
node scripts/resume/print-fde-resume.cjs
python scripts/resume/finalize-resume-pdf.py
npm run gen:covers
```

`npm run gen:covers` 用 Playwright 把 `docs/design/project-covers/*.html` 渲染成 1600×900 封面（脚本：`scripts/render-project-covers.mjs`）。`llm-wiki-lightbox.webp` 是 `/wiki` 页面实拍，不走该脚本；封面里的数据必须能在 `works.ts` / `work-details.ts` 或项目记录中找到。

## 待确认

- 制造/出行/合同/能源四类客户截图的公开授权。
- 证书缩略图公开授权。
- 影片中真实界面片段的使用范围。
