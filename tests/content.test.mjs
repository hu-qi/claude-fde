import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const pathData = readJson("data/path.json");

test("path.json contains the ten courses in order", () => {
  assert.equal(pathData.course_slugs.length, 10);
  assert.equal(pathData.source_url, "https://anthropic-partners.skilljar.com/path/claude-fde");
  assert.ok(pathData.summary_zh.length > 20);
  assert.ok(pathData.summary_en.length > 20);
  assert.ok(!Number.isNaN(Date.parse(pathData.fetched_at)));
});

test("each course JSON has required fields with source traceability", () => {
  pathData.course_slugs.forEach((slug, index) => {
    const c = readJson(`data/courses/${slug}.json`);
    assert.equal(c.slug, slug);
    assert.equal(c.order, index + 1, `${slug} order mismatch`);
    for (const field of ["title_zh", "title_en", "tagline_zh", "summary_zh", "summary_en", "source_url", "fetched_at", "access"]) {
      assert.ok(c[field], `${slug} missing ${field}`);
    }
    assert.ok(c.summary_zh.length > 40, `${slug} zh summary too short`);
    assert.ok(c.summary_en.length > 40, `${slug} en summary too short`);
    assert.ok(Array.isArray(c.points_zh) && c.points_zh.length >= 3, `${slug} needs learning points`);
    assert.ok(Array.isArray(c.curriculum), `${slug} needs curriculum array`);
    assert.equal(typeof c.outline_public, "boolean", `${slug} needs outline_public flag`);
    if (c.outline_public) {
      assert.ok(c.curriculum.length > 0, `${slug} public outline must list its lessons`);
      assert.ok(c.lesson_count > 0, `${slug} public outline must report lesson_count`);
    } else {
      // 回填学习目标不算公开大纲：不得残留课时数，也不得用学习目标顶替 curriculum。
      assert.equal(c.curriculum.length, 0, `${slug} must not backfill curriculum`);
      assert.equal(c.lesson_count, null, `${slug} must not report a lesson_count`);
    }
    assert.ok(!("duration_note_zh" in c) && !("duration_note_en" in c), `${slug} has unused duration_note fields`);
    assert.ok(c.source_url.startsWith("https://anthropic-partners.skilljar.com/path/claude-fde/"));
    assert.ok(c.lesson_count === null || c.lesson_count > 0);
  });
});

test("curriculum lessons all carry Chinese titles", () => {
  for (const slug of pathData.course_slugs) {
    const c = readJson(`data/courses/${slug}.json`);
    for (const item of c.curriculum) {
      assert.ok(item.title_en, `${slug} item missing English title`);
      assert.ok(item.title_zh, `${slug} item missing Chinese title: ${item.title_en}`);
    }
  }
});

test("each course JSON records the duration published on the source path page", () => {
  const expected = {
    "ai-capabilities-and-limitations": 60,
    "ai-fluency-for-builders": 45,
    "claude-platform-model-foundations": 60,
    "claude-platform-101": 90,
    "claude-code-101": 60,
    "claude-code-in-action": 60,
    "introduction-to-model-context-protocol": 60,
    "introduction-to-agent-skills": 30,
    "delivery-methodology": 40,
    "driving-enterprise-adoption-of-claude": 60
  };
  let total = 0;
  for (const slug of pathData.course_slugs) {
    const c = readJson(`data/courses/${slug}.json`);
    assert.equal(c.duration_minutes, expected[slug], `${slug} duration_minutes`);
    assert.equal(c.duration_zh, `约 ${expected[slug]} 分钟`, `${slug} duration_zh`);
    assert.equal(c.duration_en, `About ${expected[slug]} min`, `${slug} duration_en`);
    total += c.duration_minutes;
  }
  assert.equal(total, 565, "course durations should add up to 565 minutes");
  assert.equal(pathData.total_duration_minutes, 565, "path total duration_minutes");
});

test("course pages show the published duration instead of the missing-source note", () => {
  for (const slug of pathData.course_slugs) {
    const c = readJson(`data/courses/${slug}.json`);
    const zh = read(`docs/courses/${slug}.md`);
    const en = read(`docs/en/courses/${slug}.md`);
    assert.ok(zh.includes(`约 ${c.duration_minutes} 分钟`), `${slug} zh page duration`);
    assert.ok(en.includes(`About ${c.duration_minutes} min`), `${slug} en page duration`);
    assert.doesNotMatch(zh, /\| 预计时长 \| 源站未公开 \|/, `${slug} zh page still reports missing duration`);
  }
});

test("zh and en course pages exist with required sections", () => {
  for (const slug of pathData.course_slugs) {
    const zh = read(`docs/courses/${slug}.md`);
    const en = read(`docs/en/courses/${slug}.md`);
    for (const [content, lang, source] of [
      [zh, "zh", "原文需登录，暂未收录"],
      [en, "en", "Login required — not included"]
    ]) {
      assert.match(content, /^---[\s\S]*title:/, `${slug} ${lang} frontmatter`);
      assert.ok(content.includes(`/courses/${slug}`) || content.includes("source_url") || content.includes("anthropic-partners.skilljar.com"), `${slug} ${lang} source link`);
      assert.ok(content.includes(source), `${slug} ${lang} login-wall placeholder`);
      assert.ok(content.includes("## "), `${slug} ${lang} sections`);
    }
    assert.ok(zh.includes("## 课程大纲"), `${slug} zh curriculum heading`);
    assert.ok(en.includes("## Curriculum"), `${slug} en curriculum heading`);
  }
});

test("home, glossary and notice pages exist in both languages", () => {
  for (const p of ["docs/index.md", "docs/courses/index.md", "docs/glossary.md", "docs/notice.md", "docs/en/index.md", "docs/en/courses/index.md", "docs/en/glossary.md", "docs/en/notice.md"]) {
    assert.ok(fs.existsSync(path.join(root, p)), `${p} missing`);
  }
  const zhHome = read("docs/index.md");
  for (const slug of pathData.course_slugs) {
    assert.ok(zhHome.includes(`/courses/${slug}`), `home missing ${slug}`);
  }
  assert.ok(read("docs/notice.md").includes("Anthropic PBC"));
  assert.ok(read("docs/en/notice.md").includes("Anthropic PBC"));
});

test("lesson markdown snapshots are generated for every course", () => {
  for (const slug of pathData.course_slugs) {
    const md = read(`data/lessons/${slug}.md`);
    assert.ok(md.includes("课时大纲"));
    assert.ok(md.includes("原文需登录，暂未收录"));
    assert.ok(md.includes(`data/courses/${slug}`) || md.includes("/path/claude-fde/"));
  }
});

test("english course pages show English learning points", () => {
  for (const slug of pathData.course_slugs) {
    const c = readJson(`data/courses/${slug}.json`);
    assert.ok(Array.isArray(c.points_en) && c.points_en.length >= 3, `${slug} needs English learning points`);
    const en = read(`docs/en/courses/${slug}.md`);
    const section = en.match(/## What you will learn\n\n([\s\S]*?)\n\n## /);
    assert.ok(section, `${slug} en learning points section`);
    assert.doesNotMatch(section[1], /[\u4e00-\u9fff]/, `${slug} en learning points must not contain Chinese`);
    for (const point of c.points_en) {
      assert.ok(section[1].includes(point), `${slug} en page missing point: ${point}`);
    }
  }
});

test("home raw HTML links carry the site base prefix", () => {
  for (const p of ["docs/index.md", "docs/en/index.md"]) {
    const md = read(p);
    const rawHrefs = [...md.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(rawHrefs.length > 0, `${p} has raw HTML CTA links`);
    for (const href of rawHrefs) {
      assert.ok(href.startsWith("/claude-fde/"), `${p} raw href missing site base: ${href}`);
    }
  }
});

test("course without a public outline reports no lesson count and no duplicated outline", () => {
  const slug = "claude-platform-model-foundations";
  const c = readJson(`data/courses/${slug}.json`);
  assert.equal(c.outline_public, false, `${slug} outline_public`);
  assert.equal(c.lesson_count, null, `${slug} lesson_count`);
  assert.equal(c.curriculum.length, 0, `${slug} curriculum must stay empty`);
  assert.ok(Array.isArray(c.learning_objectives) && c.learning_objectives.length >= 3, `${slug} learning objectives`);

  const zh = read(`docs/courses/${slug}.md`);
  const en = read(`docs/en/courses/${slug}.md`);
  assert.ok(zh.includes("| 课时数 | 源站未公开 |"), `${slug} zh page must not print a lesson count`);
  assert.ok(en.includes("| Lessons | Not published by the source |"), `${slug} en page must not print a lesson count`);

  // 「学习要点」与「课程大纲」两节不得是同一份列表（回填学习目标顶替大纲会造成重复）。
  const zhPoints = zh.match(/## 学习要点\n\n([\s\S]*?)\n\n## /)[1];
  const zhOutline = zh.match(/## 课程大纲\n\n([\s\S]*?)\n\n## /)[1];
  assert.notEqual(zhOutline.trim(), zhPoints.trim(), `${slug} zh outline duplicates learning points`);
  assert.ok(!zhOutline.includes("- "), `${slug} zh outline must not list learning points as lessons`);
  const enPoints = en.match(/## What you will learn\n\n([\s\S]*?)\n\n## /)[1];
  const enOutline = en.match(/## Curriculum\n\n([\s\S]*?)\n\n## /)[1];
  assert.notEqual(enOutline.trim(), enPoints.trim(), `${slug} en outline duplicates learning points`);
  assert.ok(!enOutline.includes("- "), `${slug} en outline must not list learning points as lessons`);

  // 课时大纲快照同样不得把学习目标当作课时清单。
  const snapshot = read(`data/lessons/${slug}.md`);
  assert.doesNotMatch(snapshot, /^- /m, `${slug} lesson snapshot must not list learning points as lessons`);
});

test("home and course index pages show the total published duration", () => {
  assert.equal(pathData.total_duration_minutes, 565);
  for (const [p, label] of [
    ["docs/index.md", "565"],
    ["docs/courses/index.md", "565"],
    ["docs/en/index.md", "565"],
    ["docs/en/courses/index.md", "565"]
  ]) {
    assert.ok(read(p).includes(label), `${p} missing total duration ${label}`);
  }
});