# Issue #2 任务拆解（Task）

- [x] T1 初始化仓库骨架：`package.json`、`.gitignore`、`README.md`、`NOTICE.md`
- [x] T2 内容采集脚本 `scripts/fetch-source.mjs`：路径页 + 10 课程页 → `data/*.json`
- [x] T3 中文翻译与术语表 `scripts/translations.mjs`（课程标题/简介/要点/课时大纲）
- [x] T4 页面生成脚本 `scripts/build-content.mjs`：zh 根路径 + en `/en/`、首页、课程页、术语表、版权页、课时大纲 Markdown
- [x] T5 VitePress 配置：`base`、locales、导航、侧边栏、本地搜索、页脚
- [x] T6 主题样式与站点资源（logo/favicon）
- [x] T7 链接检查 `scripts/check-links.mjs`（站内死链 + source_url 可达）
- [x] T8 数据与页面完整性测试 `tests/content.test.mjs`
- [x] T9 GitHub Actions Pages 部署工作流（因 workflow scope 缺失，以 `specs/issue-2/deploy-pages.yml.txt` 模板交付）
- [x] T10 构建验证：`pnpm build`、`pnpm check:links`、`pnpm test`
- [x] T11 解析路径页公开的各课程时长（60/45/60/90/60/60/60/30/40/60 分钟，合计 565 分钟≈9.5 小时），写入 `data/courses/*.json` 并重新生成页面
- [x] T12 修正非公开大纲课程的数据真实性：`fetch-source.mjs` 在回填前记录 `outline_public`，`claude-platform-model-foundations` 的 `lesson_count` 置 `null`、`curriculum` 保持为空，公开学习目标改存 `learning_objectives`，页面「课时数」渲染「源站未公开」且不再重复列出学习目标
- [x] T13 首页与课程列表页展示合计时长（565 分钟），移除无引用的 `duration_note_zh/en`
- [x] T14 `base` 抽为单一来源 `site.config.mjs`；`check-links.mjs` 同时校验 `src`（图片/脚本资源）

## 后续（依赖外部权限）

- [ ] T15 为登录渠道补充 `workflow` scope（或改绑 PAT），推送 `.github/workflows/deploy-pages.yml`
- [ ] T16 仓库 Settings → Pages → Source = GitHub Actions，确认首次部署
- [ ] T17 sre 验收线上根路径与 `/en/` 返回 200；qa 做质量门禁