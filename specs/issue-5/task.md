# Issue #5 任务拆解（Task）

- [ ] T1 需求/方案/任务文档落库 `specs/issue-5/`
- [ ] T2 红：调整 `tests/content.test.mjs` —— 非公开大纲课程断言无 `## 课程大纲` / `## Curriculum` 标题、保留注记与占位；公开大纲课程保留大纲标题 + 课时清单回归断言
- [ ] T3 绿：`scripts/build-content.mjs` —— `outlineSection()` 非公开分支返回空串，新增 `outlineNote()`，`coursePage()` 改为节数组拼装
- [ ] T4 重新生成产物：`docs/courses/*`、`docs/en/courses/*`、`data/lessons/*`
- [ ] T5 验证：`pnpm test`、`pnpm build`、`node scripts/check-links.mjs`
- [ ] T6 自审查（5 轴 + 开源前置增量检查）→ 建 PR → 通知 QA