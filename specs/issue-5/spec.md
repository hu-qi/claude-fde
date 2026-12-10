# Issue #5 需求文档（Spec）

## 目标

修正教程站点对「需登录 / Skilljar 登录墙后」内容的呈现口径：统一「保留源站入口 + 标注需登录/暂未收录」，不绕过登录墙、不臆造正文与课时大纲；对源站未公开课时大纲的课程，不再输出空的「课程大纲」标题。

## 范围

**In**

- `scripts/build-content.mjs` 的 `outlineSection()`：`outline_public === false` 时不输出 `## 课程大纲` / `## Curriculum` 标题，改为用一句说明性注记告知读者源站未公开大纲。
- `scripts/build-content.mjs` 的 `coursePage()`：非公开大纲课程不再拼接空节，避免残留空行。
- `data/lessons/<slug>.md` 快照：与课程页同一口径（不出现空大纲标题），保留标题、源站链接与「原文需登录，暂未收录」尾注。
- `tests/content.test.mjs`：非公开大纲课程断言「无空大纲标题 + 保留注记/占位标注/源站链接」，公开大纲课程保留回归断言。

**Out**

- 不抓取/镜像登录后正文与视频，不改 `scripts/fetch-source.mjs` 的抓取范围与「只抓公开页面」的内容边界。
- 不新增课程数据、不补造课时或大纲。
- 不改 `lessonPlaceholder()` 的现有占位文案与源站链接。

## 现状

- 10 门课程页的「课时正文」区块由 `lessonPlaceholder()` 生成，中英文分别输出 `::: warning 原文需登录，暂未收录` / `::: warning Login required — not included`，区块内含源站课程页链接（保持现状）。
- 第 3 门 `claude-platform-model-foundations` 的 `outline_public === false`：`curriculum` 为空、`lesson_count` 为 `null`，`outlineSection()` 仍输出「## 课程大纲」标题，标题下只有一句「源站未公开……」说明 —— 即空的课程大纲标题。
- `data/lessons/claude-platform-model-foundations.md` 快照当前不含 `## 课程大纲` 标题，但课程页与快照的大纲口径由两处独立分支生成，易漂移。

## 期望行为

1. 内容边界：不绕过 Skilljar 登录墙，不抓取/镜像需登录内容。
2. 占位区块：保留源站原链接与「需登录，暂未收录」标注，不臆造正文。
3. 无公开大纲的课程：不再输出空的「课程大纲」标题，改为在「学习要点」节末尾用一行注记说明「源站未公开课时大纲，因此不列出课时清单」，仅呈现已公开的标题、简介与入口链接。
4. 中英文站按同一口径呈现（注记文案各自语言、结构对称）。
5. 公开大纲课程完全回归：仍输出「## 课程大纲 / ## Curriculum」标题与完整课时清单。

## 验收标准

- [ ] `pnpm test` 全部通过（含新增/调整后的断言）
- [ ] `claude-platform-model-foundations` 中英文课程页均不含 `## 课程大纲` / `## Curriculum` 标题，且保留注记、`原文需登录，暂未收录` / `Login required — not included` 占位与源站链接
- [ ] 其余 9 门公开大纲课程仍输出大纲标题与课时清单（回归）
- [ ] `pnpm build` 通过，`node scripts/check-links.mjs` 无站内死链
- [ ] 全站可检索到「需登录，暂未收录」标注