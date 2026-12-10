#!/usr/bin/env node
// 由 data/*.json 生成 zh-CN（根路径）与 en（/en/）Markdown 页面。
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
// base 单一来源：与 docs/.vitepress/config.mts、scripts/check-links.mjs 共用 site.config.mjs。
import { SITE_BASE } from "../site.config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const docs = path.join(root, "docs");

const pathData = JSON.parse(await fs.readFile(path.join(root, "data", "path.json"), "utf8"));
const courses = [];
for (const slug of pathData.course_slugs) {
  courses.push(JSON.parse(await fs.readFile(path.join(root, "data", "courses", `${slug}.json`), "utf8")));
}

const ROLE_ZH = "Claude Forward Deployed Engineer";
const ROLE_EN = "Claude Forward Deployed Engineer";
// VitePress 不改写 raw HTML 内的绝对链接，因此首页 CTA 等原生 <a href> 必须显式带 base
// 前缀，否则 Pages 部署后会 404；base 值来自 site.config.mjs。
const totalMinutes = pathData.total_duration_minutes || 0;
const totalDurationZh = totalMinutes
  ? `源站公开的各课程预计时长合计约 ${totalMinutes} 分钟。`
  : "";
const totalDurationEn = totalMinutes
  ? `The published course durations add up to about ${totalMinutes} minutes.`
  : "";

function escapeYaml(s = "") {
  return s.replace(/"/g, '\\"');
}

function sourceFooter(lang, c) {
  if (lang === "zh") {
    return `## 来源与版权

- 源站：[${c.title_en}](${c.source_url})
- 所属路径：[${ROLE_ZH} 学习路径](${pathData.source_url})
- 内容版权归 **Anthropic PBC / Anthropic Education** 所有，经 **Skilljar** 平台发布；本站为非官方中文学习索引，译文仅供学习参考。
- 抓取时间：${c.fetched_at}
- 完整声明见 [NOTICE](/notice)。`;
  }
  return `## Source & Copyright

- Source: [${c.title_en}](${c.source_url})
- Part of the [${ROLE_EN} learning path](${pathData.source_url})
- Content copyright belongs to **Anthropic PBC / Anthropic Education**, delivered via **Skilljar**. This is an unofficial Chinese study index; translations are for learning reference only.
- Fetched at: ${c.fetched_at}
- Full statement: [NOTICE](/en/notice).`;
}

function outlineMd(lang, curriculum) {
  const pick = (x) => (lang === "zh" ? x.title_zh || x.title_en : x.title_en);
  const lines = [];
  const hasSections = curriculum.some((x) => x.type === "section");
  if (!hasSections) {
    for (const item of curriculum) lines.push(`- ${pick(item)}`);
    return lines.join("\n");
  }
  for (const item of curriculum) {
    if (item.type === "section") lines.push(`\n### ${pick(item)}\n`);
    else lines.push(`- ${pick(item)}`);
  }
  return lines.join("\n").trim();
}

function outlineSection(lang, c) {
  // 源站未公开课时大纲：不输出空的「课程大纲」标题，改用 outlineNote() 在「学习要点」节内说明。
  if (c.outline_public === false) return "";
  const heading = lang === "zh" ? "## 课程大纲" : "## Curriculum";
  const outline = outlineMd(lang, c.curriculum);
  const fallback =
    lang === "zh" ? "源站未公开课时大纲。" : "The source does not publish a curriculum outline.";
  return `${heading}\n\n${outline || fallback}`;
}

function outlineNote(lang) {
  return lang === "zh"
    ? "> 注：源站未公开本模块的课时大纲，因此不列出课时清单。"
    : "> Note: the source does not publish a curriculum outline for this module, so no lesson list is shown.";
}

function lessonPlaceholder(lang, c) {
  if (lang === "zh") {
    return `## 课时正文

::: warning 原文需登录，暂未收录
本课程的课时正文、视频与测验需要在 Skilljar 注册（免费）并登录后访问。本站未绕过登录墙，也不镜像任何视频内容；此处仅收录源站公开的课程简介与课时大纲，完整内容请前往[源站课程页](${c.source_url})学习。
:::`;
  }
  return `## Lesson Content

::: warning Login required — not included
Lesson bodies, videos and quizzes are available only after registering (free) and signing in to Skilljar. This site does not bypass the login wall or mirror any video content. Only the public course description and curriculum outline are collected here; visit the [source course page](${c.source_url}) for the full content.
:::`;
}

function learningPoints(lang, c) {
  const points = (lang === "zh" ? c.points_zh : c.points_en) || [];
  const fallback = lang === "zh" ? "- 详见源站课程页。" : "- See the source course page for details.";
  const list = points.map((p) => `- ${p}`).join("\n") || fallback;
  const heading = lang === "zh" ? "## 学习要点" : "## What you will learn";
  // 未公开大纲时，用一句注记说明为何没有课时清单（不静默省略该信息）。
  const note = c.outline_public === false ? `\n\n${outlineNote(lang)}` : "";
  return `${heading}\n\n${list}${note}`;
}

function coursePage(lang, c) {
  const zh = lang === "zh";
  const blocks = [
    `---\ntitle: "${escapeYaml(zh ? c.title_zh : c.title_en)}"\ndescription: "${escapeYaml(zh ? c.tagline_zh : c.tagline_en)}"\norder: ${c.order}\n---`,
    zh ? `# 第 ${c.order} 门 · ${c.title_zh}` : `# Course ${c.order} · ${c.title_en}`,
    `> ${zh ? c.tagline_zh : c.tagline_en}`,
    zh
      ? `## 课程概览\n\n${c.summary_zh}\n\n| 项目 | 信息 |\n| --- | --- |\n| 课程顺序 | 第 ${c.order} / ${courses.length} 门 |\n| 课时数 | ${c.lesson_count ?? "源站未公开"} |\n| 预计时长 | ${c.duration_zh ?? "源站未公开"} |\n| 访问方式 | 课时需注册并登录 Skilljar（免费） |\n| 源站页面 | [${c.title_en}](${c.source_url}) |`
      : `## Overview\n\n${c.summary_en}\n\n| Item | Detail |\n| --- | --- |\n| Position | Course ${c.order} of ${courses.length} |\n| Lessons | ${c.lesson_count ?? "Not published by the source"} |\n| Estimated time | ${c.duration_en ?? "Not published by the source"} |\n| Access | Lessons require a free Skilljar account and sign-in |\n| Source | [${c.title_en}](${c.source_url}) |`,
    learningPoints(lang, c),
    outlineSection(lang, c),
    lessonPlaceholder(lang, c),
    sourceFooter(lang, c)
  ];
  return `${blocks.filter(Boolean).join("\n\n")}\n`;
}

function homePage(lang) {
  const list = courses
    .map((c) => {
      const title = lang === "zh" ? c.title_zh : c.title_en;
      const tag = lang === "zh" ? c.tagline_zh : c.tagline_en;
      return `| ${c.order} | [${title}](/courses/${c.slug}) | ${tag} |`;
    })
    .join("\n");
  if (lang === "zh") {
    return `---
layout: home
title: Claude FDE 中文教程
titleTemplate: Claude Forward Deployed Engineer 学习路径
---

<div class="home-custom">

# Claude Forward Deployed Engineer 中文教程

把 Anthropic 的 **Claude Forward Deployed Engineer** 学习路径整理为结构化中文教程：1 个路径总览 + 10 门课程，默认简体中文，保留[英文原版](/en/)。

<div class="home-actions">
  <a class="btn primary" href="${SITE_BASE}courses/claude-code-101">从 Claude Code 入门开始</a>
  <a class="btn" href="${SITE_BASE}glossary">术语表</a>
  <a class="btn" href="${SITE_BASE}en/">English</a>
</div>

## 学习路径概览

${pathData.summary_zh}

${totalDurationZh}

> 源站：[${ROLE_ZH}](${pathData.source_url}) · 内容版权归 Anthropic / Skilljar 所有，本站为非官方中文学习索引。

## 课程顺序

| # | 课程 | 简介 |
| --- | --- | --- |
${list}

## 学习建议

1. **先打基础**：从第 1–2 门建立 AI 能力与局限、AI 素养的共同语言。
2. **再上平台**：第 3–4 门理解 Claude 平台、API、模型选择与 Agent 循环。
3. **动手实践**：第 5–8 门集中练习 Claude Code、MCP 与 Agent Skills。
4. **落地交付**：第 9–10 门学习方法论与企业推广，把技术转化为业务成果。

::: tip 关于登录墙
课时正文、视频与测验需在 Skilljar 免费注册并登录后访问。本站收录源站公开的课程简介与课时大纲，并为每门课保留原文链接；未收录内容以「原文需登录，暂未收录」标注，不生成空白页。
:::

</div>
`;
  }
  const enList = courses
    .map((c) => `| ${c.order} | [${c.title_en}](/en/courses/${c.slug}) | ${c.tagline_en} |`)
    .join("\n");
  return `---
layout: home
title: Claude FDE Guide
titleTemplate: Claude Forward Deployed Engineer
---

<div class="home-custom">

# Claude Forward Deployed Engineer

A structured guide to Anthropic's **Claude Forward Deployed Engineer** learning path: one path overview and ten courses. Chinese is the default language; this is the English edition.

<div class="home-actions">
  <a class="btn primary" href="${SITE_BASE}en/courses/claude-code-101">Start with Claude Code 101</a>
  <a class="btn" href="${SITE_BASE}en/glossary">Glossary</a>
  <a class="btn" href="${SITE_BASE}">中文</a>
</div>

## Path overview

${pathData.summary_en}

${totalDurationEn}

> Source: [${ROLE_EN}](${pathData.source_url}) · Content copyright Anthropic / Skilljar. This is an unofficial study index.

## Courses

| # | Course | Summary |
| --- | --- | --- |
${enList}

## Suggested order

1. **Foundations** — courses 1–2 build a shared language for AI capabilities, limitations and fluency.
2. **Platform** — courses 3–4 cover the Claude Platform, API, model choice and the agent loop.
3. **Hands-on** — courses 5–8 focus on Claude Code, MCP and Agent Skills.
4. **Delivery** — courses 9–10 turn the technology into business outcomes through methodology and adoption.

::: tip About the login wall
Lesson bodies, videos and quizzes require a free Skilljar account and sign-in. This site collects the publicly available course descriptions and outlines and links to each source page. Content that is not collected is marked "Login required — not included"; no blank pages are generated.
:::

</div>
`;
}

function coursesIndex(lang) {
  const rows = courses
    .map((c) => {
      if (lang === "zh")
        return `| ${c.order} | [${c.title_zh}](/courses/${c.slug}) | ${c.lesson_count ?? "源站未公开"} | ${c.duration_zh ?? "源站未公开"} |`;
      return `| ${c.order} | [${c.title_en}](/en/courses/${c.slug}) | ${c.lesson_count ?? "N/A"} | ${c.duration_en ?? "N/A"} |`;
    })
    .join("\n");
  if (lang === "zh") {
    return `---
title: 全部课程
description: Claude FDE 学习路径的 10 门课程
---

# 全部课程

按学习路径顺序排列，共 ${courses.length} 门课程。

${totalDurationZh}

| # | 课程 | 课时数 | 预计时长 |
| --- | --- | --- | --- |
${rows}

> 完整路径见 [首页](/)；英文版见 [English](/en/courses/)。
`;
  }
  return `---
title: All courses
description: The ten courses in the Claude FDE learning path
---

# All courses

In learning-path order, ${courses.length} courses in total.

${totalDurationEn}

| # | Course | Lessons | Estimated time |
| --- | --- | --- | --- |
${rows}

> See the [home page](/en/) for the full path; Chinese edition: [中文](/courses/).
`;
}

function glossaryPage(lang) {
  const rows = [
    ["Agent", "智能体：能够自主规划、调用工具并循环执行任务的 AI 系统。", "An AI system that can plan, call tools and loop autonomously."],
    ["Claude Code", "Anthropic 的终端 AI 编程助手，可在代码库中读写、运行命令。", "Anthropic's terminal AI coding agent that reads, writes and runs commands in your repository."],
    ["MCP", "Model Context Protocol：把 Claude 连接到外部工具与数据的开放协议。", "Model Context Protocol: an open protocol connecting Claude to external tools and data."],
    ["Skill", "可复用的 Markdown 指令包，Claude 在匹配任务时自动加载。", "A reusable Markdown instruction package that Claude loads automatically for matching tasks."],
    ["Hook", "在特定事件触发时自动执行的脚本或命令。", "A script or command that runs automatically when a specific event fires."],
    ["Subagent", "由主 Agent 派生、拥有独立上下文与工具集的专用 Agent。", "A specialized agent spawned by the main agent with its own context and tools."],
    ["Context Window", "模型单次请求可处理的最大 Token 数。", "The maximum number of tokens a model can process in a single request."],
    ["Token", "模型处理文本的基本单位，约等于一个词片段。", "The basic unit of text a model processes, roughly a word fragment."],
    ["4D Framework", "AI 协作的四个能力：委派、描述、辨别、尽责。", "Four AI collaboration competencies: Delegation, Description, Discernment and Diligence."]
  ];
  const body = rows
    .map((r) =>
      lang === "zh"
        ? `| ${r[0]} | ${r[1]} |`
        : `| ${r[0]} | ${r[3]} |`
    )
    .join("\n");
  if (lang === "zh") {
    return `---
title: 术语表
description: Claude FDE 学习路径中的核心术语
---

# 术语表

关键术语保留英文原名，并在首次出现时附中文释义。

| 术语 | 释义 |
| --- | --- |
${body}
`;
  }
  return `---
title: Glossary
description: Core terms used across the Claude FDE learning path
---

# Glossary

| Term | Meaning |
| --- | --- |
${body}
`;
}

function noticePage(lang) {
  const notice = `# 版权与来源声明

本站内容整理自 Anthropic 官方学习平台：

- 学习路径：**Claude Forward Deployed Engineer**
- 原始地址：<https://anthropic-partners.skilljar.com/path/claude-fde>
- 原始内容版权归属：**Anthropic PBC**（Anthropic Education / Anthropic Academy）
- 承载平台：**Skilljar**（<https://www.skilljar.com/>）

## 使用说明

- 本站为**非官方**中文学习索引与翻译，仅供学习参考，不代表 Anthropic 官方立场。
- 站内课程简介、课时大纲等公开信息均摘自源站公开页面，页面保留原始链接（\`source_url\`）以便溯源。
- 站内中文译文为爱好者翻译，可能与英文原文存在差异；如有冲突，以源站原文为准。
- 课时正文、视频、测验等需在 Skilljar 注册（免费）并登录后访问。本站**未绕过登录墙**，也未收录、镜像或转码任何视频内容。
- 如需访问完整课程内容，请前往源站注册学习。
- 若权利人认为本站内容不当，请联系仓库维护者删除。

## 商标

Claude、Anthropic、Claude Code、Model Context Protocol（MCP）等名称与标识归其各自权利人所有。`;
  const noticeEn = `# Copyright & Source Notice

Content on this site is organized from Anthropic's official learning platform:

- Learning path: **Claude Forward Deployed Engineer**
- Source: <https://anthropic-partners.skilljar.com/path/claude-fde>
- Copyright: **Anthropic PBC** (Anthropic Education / Anthropic Academy)
- Hosting platform: **Skilljar** (<https://www.skilljar.com/>)

## Usage

- This is an **unofficial** Chinese study index and translation for learning reference only. It does not represent Anthropic's official position.
- Public course descriptions and curriculum outlines are collected from public source pages, and every page keeps its original \`source_url\` for traceability.
- Chinese translations are community translations and may differ from the English originals; the source prevails in case of conflict.
- Lesson bodies, videos and quizzes require a free Skilljar account and sign-in. This site **does not bypass the login wall** and does not collect, mirror or transcode any video content.
- To access full course content, register on the source site.
- If a rights holder believes content here is inappropriate, please contact the repository maintainer for removal.

## Trademarks

Claude, Anthropic, Claude Code, Model Context Protocol (MCP) and related names and logos belong to their respective owners.`;
  if (lang === "zh") return `---\ntitle: 版权声明\n---\n\n${notice}\n`;
  return `---\ntitle: Copyright Notice\n---\n\n${noticeEn}\n`;
}

async function write(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content, "utf8");
}

// zh
await write(path.join(docs, "index.md"), homePage("zh"));
await write(path.join(docs, "courses", "index.md"), coursesIndex("zh"));
await write(path.join(docs, "glossary.md"), glossaryPage("zh"));
await write(path.join(docs, "notice.md"), noticePage("zh"));
// en
await write(path.join(docs, "en", "index.md"), homePage("en"));
await write(path.join(docs, "en", "courses", "index.md"), coursesIndex("en"));
await write(path.join(docs, "en", "glossary.md"), glossaryPage("en"));
await write(path.join(docs, "en", "notice.md"), noticePage("en"));

// course pages + lesson markdown
for (const c of courses) {
  await write(path.join(docs, "courses", `${c.slug}.md`), coursePage("zh", c));
  await write(path.join(docs, "en", "courses", `${c.slug}.md`), coursePage("en", c));
  const lessonOutline =
    c.outline_public === false
      ? "源站未公开本模块的课时大纲；公开学习目标见课程页「学习要点」。"
      : outlineMd("zh", c.curriculum);
  const lessonFile = `# ${c.title_zh} · 课时大纲

> 源站：${c.source_url}
> 抓取时间：${c.fetched_at}
> 访问方式：课时正文需注册并登录 Skilljar 后访问。

${lessonOutline}

---

> 原文需登录，暂未收录。课时正文、视频与测验请前往源站学习。
`;
  await write(path.join(root, "data", "lessons", `${c.slug}.md`), lessonFile);
}

console.log(`Generated ${courses.length * 2 + 8} markdown pages → docs/`);