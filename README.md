# Claude FDE 中文教程

把 Anthropic 的 [Claude Forward Deployed Engineer](https://anthropic-partners.skilljar.com/path/claude-fde) 学习路径（1 个路径页 + 10 门课程）整理为结构化中文教程站点。

- 线上站点：<https://hu-qi.github.io/claude-fde/>
- 英文版：<https://hu-qi.github.io/claude-fde/en/>
- 默认语言：简体中文（`zh-CN`），保留英文（`/en/`）

## 技术栈

- [VitePress](https://vitepress.dev/) 1.x（Node 20 + pnpm）
- `base: '/claude-fde/'`（唯一来源 `site.config.mjs`），中文位于站点根路径，英文位于 `/en/`
- GitHub Actions 构建并发布到 GitHub Pages

## 目录结构

```text
docs/                          # VitePress 站点源文件
  .vitepress/config.mts        # locales / 导航 / 侧边栏 / 本地搜索（base 引用 site.config.mjs）
  .vitepress/theme/            # 自定义主题与样式
  index.md                     # zh-CN 首页（学习路径总览）
  courses/<slug>.md            # 10 门中文课程页（由脚本生成）
  glossary.md / notice.md
  en/...                       # 英文站点（同构）
data/
  path.json                    # 学习路径元数据
  courses/<slug>.json          # 10 门课程结构化记录
  lessons/<slug>.md            # 公开课时大纲 + 登录墙占位
scripts/
  fetch-source.mjs             # 抓取源站公开页并归一化
  build-content.mjs            # 由 data 生成 zh/en Markdown 页面
  check-links.mjs              # 站内死链 + source_url 可达性检查
site.config.mjs                # 站点 base 单一来源（脚本与配置共同引用）
specs/issue-2/                 # 本 Issue 的需求、方案与任务拆解
specs/issue-2/deploy-pages.yml.txt  # Pages 工作流模板（待 workflow scope 就绪后复制到 .github/workflows/）
NOTICE.md                      # 来源与版权声明
```

## 本地开发

```bash
pnpm install
pnpm dev        # 生成内容并启动本地开发服务器
pnpm build      # 生成内容并构建静态站点到 docs/.vitepress/dist
pnpm check:links -- --offline   # 站内死链检查（跳过源站网络检查）
pnpm check:links                # 站内死链 + 10 个 source_url 可达性检查
pnpm test       # 数据结构与页面完整性测试
```

## 增量更新内容

```bash
pnpm fetch      # 重新抓取源站公开页面，刷新 data/*.json（保留中文翻译）
pnpm content    # 由 data 重新生成 docs 页面
```

> 只抓取公开页面；课时正文、视频与测验需在 Skilljar 免费注册并登录后访问。站点不绕过登录墙，未收录内容以「原文需登录，暂未收录」+ 源链接占位。

## 部署

将 `specs/issue-2/deploy-pages.yml.txt` 复制为 `.github/workflows/deploy-pages.yml` 后，推送到 `main` 触发部署：`pnpm install` → `pnpm test` → `pnpm build` → 链接检查 → 上传 artifact → `deploy-pages`。

需要在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

> ⚠️ 若推送账号的 GitHub 授权 scope 不含 `workflow`，包含 `.github/workflows/` 的推送会被 GitHub 拒绝。此时需为登录渠道补充 `workflow` scope 后重新授权，或改用具备 `workflow` 权限的 PAT/App token 推送。

## 版权

内容版权归 **Anthropic PBC / Anthropic Education** 所有，经 **Skilljar** 发布。本站为非官方中文学习索引，译文仅供学习参考。详见 [NOTICE.md](./NOTICE.md)。