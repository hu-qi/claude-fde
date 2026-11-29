#!/usr/bin/env node
// 抓取 Claude FDE 学习路径源站（Skilljar）公开页面，归一化为结构化 JSON。
// 仅抓取公开页面，不绕过登录墙，不抓取课时正文与视频。
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { courses as translations, fallbackOutline } from "./translations.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const PATH_URL = "https://anthropic-partners.skilljar.com/path/claude-fde";
const SOURCE_ORIGIN = "https://anthropic-partners.skilljar.com";

const SLUG_TO_ORDER = {
  "ai-capabilities-and-limitations": 1,
  "ai-fluency-for-builders": 2,
  "claude-platform-model-foundations": 3,
  "claude-platform-101": 4,
  "claude-code-101": 5,
  "claude-code-in-action": 6,
  "introduction-to-model-context-protocol": 7,
  "introduction-to-agent-skills": 8,
  "delivery-methodology": 9,
  "driving-enterprise-adoption-of-claude": 10
};

const decode = (s = "") =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

async function getHtml(url) {
  const res = await fetch(url, {
    headers: { "user-agent": "claude-fde-docs/1.0 (+https://github.com/hu-qi/claude-fde)" }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function extractCurriculum(html) {
  const ul = html.match(/<ul class="dp-curriculum">([\s\S]*?)<\/ul>/);
  if (!ul) return [];
  const body = ul[1];
  const items = [];
  const re =
    /<li class="section[^"]*">([\s\S]*?)<\/li>|<li class="\s*(lesson-[a-z]+)"[^>]*>([\s\S]*?)<\/li>/g;
  let m;
  while ((m = re.exec(body))) {
    if (m[1] !== undefined) {
      const title = decode(m[1]);
      if (title) items.push({ type: "section", title_en: title, title_zh: null, kind: null });
    } else {
      const titleMatch = m[3].match(/<div class="lesson-wrapper">\s*<div>([\s\S]*?)<span/);
      const title = titleMatch ? decode(titleMatch[1]) : "";
      if (title) items.push({ type: "lesson", title_en: title, title_zh: null, kind: m[2] });
    }
  }
  return items;
}

function extractMeta(html) {
  const title = decode((html.match(/<title>(.*?)<\/title>/) || [])[1] || "");
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "\n");
  const lines = text
    .split("\n")
    .map((l) => decode(l))
    .filter(Boolean);
  const idx = lines.findIndex((l) => /^Course \d+ of \d+ in/.test(l));
  const tagline_en = idx >= 0 ? lines[idx + 2] || "" : "";
  const aboutIdx = lines.indexOf("About this course");
  const about = [];
  if (aboutIdx >= 0) {
    for (const line of lines.slice(aboutIdx + 1)) {
      if (["Curriculum", "Learning objectives", "What you'll learn", "Data and Privacy"].includes(line)) break;
      about.push(line);
    }
  }
  return { title_en: title, tagline_en, about_en: about.join(" ") };
}

async function main() {
  const fetchedAt = new Date().toISOString();
  const pathHtml = await getHtml(PATH_URL);
  const pathTitle = decode((pathHtml.match(/<title>(.*?)<\/title>/) || [])[1] || "Claude Forward Deployed Engineer");

  await fs.mkdir(path.join(root, "data", "courses"), { recursive: true });

  const courseRecords = [];
  for (const [slug, order] of Object.entries(SLUG_TO_ORDER)) {
    const url = `${PATH_URL}/${slug}`;
    const html = await getHtml(url);
    const meta = extractMeta(html);
    let curriculum = extractCurriculum(html);
    const t = translations[slug] || {};
    for (const item of curriculum) {
      item.title_zh = (t.lessons_zh && t.lessons_zh[item.title_en]) || null;
    }
    if (curriculum.length === 0 && fallbackOutline[slug]) {
      curriculum = fallbackOutline[slug].map((item) => ({
        type: "lesson",
        title_en: item.en,
        title_zh: item.zh,
        kind: "lesson-modular"
      }));
    }
    const lessons = curriculum.filter((c) => c.type === "lesson");
    const record = {
      slug,
      order,
      title_zh: t.title_zh || meta.title_en,
      title_en: meta.title_en,
      tagline_zh: t.tagline_zh || "",
      tagline_en: meta.tagline_en,
      summary_zh: t.summary_zh || "",
      summary_en: meta.about_en,
      points_zh: t.points_zh || [],
      points_en: t.points_en || [],
      lesson_count: lessons.length || null,
      duration: null,
      duration_note_zh: "源站未公开",
      duration_note_en: "Not published by the source",
      access: "login-required",
      outline_public: curriculum.length > 0,
      curriculum,
      source_url: url,
      path_url: PATH_URL,
      source_site: "Skilljar / Anthropic Education",
      fetched_at: fetchedAt
    };
    await fs.writeFile(
      path.join(root, "data", "courses", `${slug}.json`),
      JSON.stringify(record, null, 2) + "\n",
      "utf8"
    );
    courseRecords.push(record);
  }

  const pathData = {
    slug: "claude-fde",
    title_zh: "Claude Forward Deployed Engineer 学习路径",
    title_en: "Claude Forward Deployed Engineer",
    summary_zh:
      "Claude Forward Deployed Engineer（FDE）是 Anthropic 面向交付工程师的学习路径，共 10 门课程，覆盖 AI 基础、AI 素养、Claude 平台与模型、Claude Code、MCP、Agent Skills、交付方法论与企业采用。",
    summary_en:
      "The Claude Forward Deployed Engineer path collects 10 courses covering AI fundamentals, AI fluency, the Claude Platform, Claude Code, MCP, Agent Skills, delivery methodology and enterprise adoption.",
    source_url: PATH_URL,
    source_site: "Skilljar / Anthropic Education",
    fetched_at: fetchedAt,
    course_slugs: Object.entries(SLUG_TO_ORDER)
      .sort((a, b) => a[1] - b[1])
      .map(([slug]) => slug),
    path_title_en: pathTitle
  };
  await fs.writeFile(path.join(root, "data", "path.json"), JSON.stringify(pathData, null, 2) + "\n", "utf8");

  console.log(`Fetched path + ${courseRecords.length} courses → data/`);
}

main().catch((err) => {
  console.error(`[fetch-source] ${err.message}`);
  process.exit(1);
});