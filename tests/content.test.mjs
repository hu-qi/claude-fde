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
    assert.ok(Array.isArray(c.curriculum) && c.curriculum.length > 0, `${slug} needs curriculum`);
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