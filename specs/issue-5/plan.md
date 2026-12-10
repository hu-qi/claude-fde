# Issue #5 方案设计（Plan）

## 总体方案

内容生成脚本是 `docs/` 与 `data/lessons/` 的唯一事实生产者，问题出在「非公开大纲」分支仍然先输出标题再写说明。方案是把这个分支从「输出带标题的说明」改为「不输出该节 + 一行注记」，并让课程页与快照共用同一口径。

```text
data/courses/<slug>.json (outline_public / curriculum)
        └─ build-content.mjs
             ├─ coursePage()      → docs/courses/<slug>.md, docs/en/courses/<slug>.md
             └─ lesson snapshot   → data/lessons/<slug>.md
```

## 实现要点

1. `outlineSection(lang, c)`
   - `outline_public === false` → 直接返回空串（不再拼接 `## 课程大纲` / `## Curriculum`）。
   - 公开大纲分支保持不变：标题 + `outlineMd()` 结果；`curriculum` 为空时仍保留原 fallback 说明（不属本 Issue 场景，不改行为）。
2. `outlineNote(lang)`（新增，单一文案来源）
   - 非公开大纲的说明句，`outlineSection()` 置空后由「学习要点」节末尾以 blockquote 注记呈现，中英文各一份，避免课程页静默缺失大纲且英文站无任何说明。
3. `coursePage(lang, c)`
   - 改为按「节数组」拼装（frontmatter/正文头、概览、学习要点（含可选注记）、大纲（可为空）、课时正文占位、来源与版权），用 `filter(Boolean).join("\n\n")` 拼接，空大纲不再留下多余空行或空标题。
4. `data/lessons/<slug>.md`
   - 非公开大纲：沿用「源站未公开本模块的课时大纲；公开学习目标见课程页「学习要点」。」说明，不含 `## 课程大纲` 标题与课时清单；保留 H1 标题、源站链接、抓取时间、访问方式与「原文需登录，暂未收录」尾注。
   - 公开大纲：行为不变（大纲列表 + 尾注）。
5. `lessonPlaceholder()` 不动：源站链接与「原文需登录，暂未收录」/「Login required — not included」保持原样。

## 测试 seam

- seam = 生成产物 + 内容函数产出的 Markdown（沿用现有 `tests/content.test.mjs` 对 `docs/**.md`、`data/lessons/*.md` 的文件级断言），不新增内部函数级 seam。
- 新增/调整断言：
  - 非公开大纲课程：中英文页 `^## 课程大纲$` / `^## Curriculum$` 不存在；注记句存在；占位标注与 `source_url` 仍在。
  - 公开大纲课程：仍存在大纲标题，且清单覆盖 `curriculum` 中每条 `title_zh` / `title_en`（回归）。
- TDD：先提交失败断言（红，当前产物仍有空标题）→ 再提交实现 + 重新生成产物（绿）。

## 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| 移除标题导致「学习要点」与「课程大纲」正则断言失效 | Med | 同步改写 `tests/content.test.mjs` 相关断言，并新增公开大纲回归断言 |
| 节数组拼装改变页面空行结构，影响既有正则断言 | Med | 全量 `pnpm test` + `pnpm build` + `check-links` 验证 |
| 生成产物遗漏导致页面与脚本不一致 | Low | 脚本按 `path.json` 全量生成，CI/本地跑 `pnpm content` 后核对 `git status` |