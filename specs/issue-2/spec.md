# Issue #2 需求文档（Spec）

## 目标

把 Claude Forward Deployed Engineer 学习路径（<https://anthropic-partners.skilljar.com/path/claude-fde>，1 个路径页 + 10 门课程）整理为结构化中文教程站点，默认 zh-CN、保留 en，部署到 <https://hu-qi.github.io/claude-fde/>。

## 范围

**In**

- 源站公开页抓取与结构化落库：`data/*.json` + Markdown 正文
- VitePress 1.x 双语站点：中文根路径、英文 `/en/`
- 语言切换与导航/侧边栏/搜索/页脚本地化
- GitHub Actions → GitHub Pages 部署
- NOTICE 版权与来源声明

**Out**

- 绕过 Skilljar 登录墙、自动注册抓取课时正文/视频
- 视频镜像或转码
- 自建后端、评论或用户系统

## 功能需求

1. 抓取脚本读取路径页与 10 个课程详情页，输出每门课程的结构化记录：标题（zh/en）、简介（zh/en）、课时数、时长（源站未公开则空）、访问方式、课时大纲、`source_url`、`fetched_at`、语言。
2. 由 data 生成中英文课程页；每页含概览、学习要点、课时大纲、登录墙占位说明、源站链接、来源与版权。
3. 首页按学习路径顺序呈现 10 门课程，导航零死链。
4. 默认中文（根路径），提供 `/en/` 英文版与语言切换。
5. 构建通过、站内死链 0、10 个 `source_url` 可达。
6. push main 自动构建并部署至 Pages。

## 验收标准

- 10 门课程页均可访问，字段完整（标题、中文简介、课时数/时长占位、原文链接）。
- 首页完整呈现学习路径与课程顺序。
- zh-CN ↔ en 切换可用、默认中文。
- `vitepress build` 通过；站内死链 0；10 个 source_url 可达。
- push main 自动部署，站点根路径与 `/en/` 返回 200。
- 登录墙内容以「原文需登录，暂未收录」+ 源链接占位，无空白页。
- 页脚/NOTICE 注明来源与版权。

## 前置条件与阻断风险

- 平台预检：当前登录授权渠道未包含 `workflow` scope，**包含 `.github/workflows/` 的推送会被 GitHub 拒绝**。需管理员为登录渠道补充 `workflow` scope 并重新授权，或改绑具备 `workflow` 权限的 PAT。该风险在编码前已告知用户（见 Issue 评论），不阻塞站点其余部分开发。当前工作流以 `specs/issue-2/deploy-pages.yml.txt` 模板形式交付，权限就绪后复制到 `.github/workflows/deploy-pages.yml` 即可生效。
- GitHub Pages Source 需设置为 **GitHub Actions**（首次部署前由仓库管理员确认）。
- 源站结构可能改版导致选择器失效：选择器集中在 `scripts/fetch-source.mjs`，失败时保留上次 `data/` 快照并手工补录。

## 合规

仅抓取公开页；仅做摘要与翻译；不镜像视频；标注非官方与版权归属。