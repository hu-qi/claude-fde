# Issue #2 方案设计（Plan）

## 总体方案

VitePress 1.x（Node 20 + pnpm）生成静态双语站点：

```text
源站公开页 --fetch-source.mjs--> data/*.json
data + translations --build-content.mjs--> docs/**/*.md
docs --vitepress build--> docs/.vitepress/dist --Actions--> GitHub Pages
```

`data/` 是唯一内容事实源；课程 Markdown 由脚本生成，保证 zh/en 结构一致、可增量重建。

## 数据模型

`data/path.json`

```json
{
  "slug": "claude-fde",
  "title_zh": "...", "title_en": "...",
  "summary_zh": "...", "summary_en": "...",
  "source_url": "...", "fetched_at": "...",
  "course_slugs": ["...", "..."]
}
```

`data/courses/<slug>.json`

```json
{
  "slug": "...", "order": 1,
  "title_zh": "...", "title_en": "...",
  "tagline_zh": "...", "tagline_en": "...",
  "summary_zh": "...", "summary_en": "...",
  "points_zh": ["..."],
  "lesson_count": 13,
  "duration": null,
  "access": "login-required",
  "outline_public": true,
  "curriculum": [{ "type": "section|lesson", "title_zh": "...", "title_en": "...", "kind": "lesson-modular" }],
  "source_url": "...", "fetched_at": "..."
}
```

## 关键决策

| 决策 | 选择 | 理由 |
| --- | --- | --- |
| 框架 | VitePress 1.x | 原生 locales + 本地搜索 + 纯静态，Pages 零后端 |
| 语言路径 | 中文在根、英文 `/en/` | 满足默认中文 |
| 内容落库 | JSON 事实源 + 生成 Markdown | 满足正文 Markdown、清单 JSON、可溯源 |
| 抓取 | 公开页 `fetch` + 正则解析 | 合规、无额外依赖；不绕过登录墙 |
| 搜索 | VitePress localSearch | 无外部依赖，双语独立索引 |
| 部署 | Actions artifact + `deploy-pages` | CI 可重复，不提交构建产物 |

## 测试 seam

- **数据契约 seam**：`data/path.json` + `data/courses/*.json` 字段完整性（tests/content.test.mjs）。
- **页面产物 seam**：`docs/` 生成后的中英文课程页存在且包含标题、大纲、登录墙占位、源链接。
- **链接 seam**：`scripts/check-links.mjs` 对构建产物做站内死链与 source_url 可达性检查。

## 里程碑

| 里程碑 | 交付物 | 判据 |
| --- | --- | --- |
| M1 内容采集与结构化建档 | `scripts/fetch-source.mjs`、`data/` 全量、zh 课程页 | 10 门 JSON 字段完整、可重复抓取 |
| M2 双语站点与导航 | i18n 配置、切换器、sidebar、搜索、术语表 | zh↔en 切换正常、无死链 |
| M3 Pages 上线与 CI | workflow、base 路径、NOTICE | 站点 URL 返回 200，push main 自动部署 |

## 风险与应对

- **workflow 推送被拒**（已知阻断）：登录渠道补 `workflow` scope 或改绑 PAT；本 PR 先交付除 workflow 外的全部内容，workflow 文件随分支提交，若推送被拒则降级为 `specs/issue-2/deploy-pages.yml.txt` 并在 Issue 说明。
- **Pages 未启用**：管理员在 Settings → Pages 将 Source 设为 GitHub Actions。
- **源站改版**：选择器集中，抓取失败保留快照。
- **版权**：仅摘要与翻译、不镜像视频、NOTICE 声明。