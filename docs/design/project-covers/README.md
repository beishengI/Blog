# Project cover plates · 项目封面源稿

这组 HTML 是 6 张 1600×900 项目封面的**版式源稿**（纯 HTML/CSS，无外部图片库）。字体来自 `video/report-journey/assets/type/`，纸张肌理来自 `video/report-journey/assets/sets/paper-grain.png`；这些目录在 `.gitignore` 内，属于本机资产。

| HTML | 输出 |
|---|---|
| `qwen3-service-trace.html` | `public/showcase/projects/qwen3-service-trace.webp` |
| `lite-mamba-study.html` | `public/showcase/projects/lite-mamba-study.webp` |
| `mes-system-trace.html` | `public/showcase/projects/mes-system-trace.webp` |
| `taxi-migration-map.html` | `public/showcase/projects/taxi-migration-map.webp` |
| `unionplore-platform-map.html` | `public/showcase/projects/unionplore-platform-map.webp` |
| `scp-collection-flow.html` | `public/showcase/projects/scp-collection-flow.webp` |

另有 `llm-wiki-lightbox.webp`：它是 `/wiki` 页面 1600×900 实拍，不是这里的 HTML 产出。

## 重新生成

```powershell
npm run gen:covers            # 全部 6 张
node scripts/render-project-covers.mjs qwen   # 只重渲染文件名包含 qwen 的源稿
```

脚本 `scripts/render-project-covers.mjs` 用本机 Chrome（Playwright）截图到 `.verify/cover-renders/*.png`，再调用 Python Pillow 转成 1600×900 WebP（quality 82 / method 6）。需要 Playwright 的 Chrome channel 与 Python PIL。

## 编辑约束

- 每张封面必须保留 `P-0x / 检查所见 · STUDY REPORT` 页眉、`BS-2026-12` 版次、`PLATE 0x / 07 · 读片报告` 页脚与底部来源说明。
- 封面内的数字只能来自 `src/data/works.ts` / `work-details.ts` / 项目记录；不得新增未经确认的指标。`412ms` 必须带「待复核」；UnionPlore 必须保留「参赛作品 · 团队分工待确认」；SCP 必须保留「Phase 1 · 合成数据」；MES 界面已脱敏。
- 改完 HTML 后重跑 `npm run gen:covers`，并更新 `docs/asset-ledger.md` 与对应 evidence caption。
- 封面下沿均写「示意图 / EVIDENCE MAP」；HTML 里是设计源稿，不要把这些示意当成原始 UI 截图。
