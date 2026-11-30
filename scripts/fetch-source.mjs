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

// 源站「学习路径页」的课程卡片公开标注了每门课的预计时长（如 “About 60 min”）。
// 课程详情页本身不展示时长，因此时长只能从路径页解析，再按课程标题回填到各课程记录。
function normalizeTitle(s = "") {
  return decode(s).toLowerCase().replace(/\s+/g, " ").trim();
}

function extractPathDurations(html) {
  const durations = new Map();
  const cards = html.matchAll(
    /<a class="course"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g
  );
  for (const [, href, body] of cards) {
    const titleMatch = body.match(/<h4>(.*?)<\/h4>/);
    const descMatch = body.match(/<p>(.*?)<\/p>/);
    if (!titleMatch || !descMatch) continue;
    const minutesMatch = decode(descMatch[1]).match(/about\s+(\d+)\s*min/i);
    if (!minutesMatch) continue;
    const title = normalizeTitle(titleMatch[1]);
    if (!title) continue;
    durations.set(title, Number(minutesMatch[1]));
    const slug = href.split("/").pop();
    if (slug) durations.set(`slug:${slug}`, Number(minutesMatch[1]));
  }
  return durations;
}

function durationFields(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return {
      duration_minutes: null,
      duration_zh: "源站未公开",
      duration_en: "Not published by the source",
      duration: null
    };
  }
  return {
    duration_minutes: minutes,
    duration_zh: `约 ${minutes} 分钟`,
    duration_en: `About ${minutes} min`,
    duration: `${minutes} min`
  };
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
  const pathDurations = extractPathDurations(pathHtml);

  await fs.mkdir(path.join(root, "data", "courses"), { recursive: true });

  const courseRecords = [];
  for (const [slug, order] of Object.entries(SLUG_TO_ORDER)) {
    const url = `${PATH_URL}/${slug}`;
    const html = await getHtml(url);
    const meta = extractMeta(html);
    const curriculum = extractCurriculum(html);
    // outline_public 必须在任何回填之前确定：源站未公开课时大纲时，回填学习目标不算「已公开」，
    // 否则 lesson_count 会把学习目标条数误报成课时数、页面出现「未公开大纲」与「课时数 N」自相矛盾。
    const outlinePublic = curriculum.length > 0;
    const t = translations[slug] || {};
    for (const item of curriculum) {
      item.title_zh = (t.lessons_zh && t.lessons_zh[item.title_en]) || null;
    }
    // 源站未公开课时大纲的课程：公开学习目标单独归档，不顶替 curriculum（curriculum 保持为空）。
    const learningObjectives = outlinePublic
      ? []
      : (fallbackOutline[slug] || []).map((item) => ({ title_en: item.en, title_zh: item.zh }));
    const lessons = curriculum.filter((c) => c.type === "lesson");
    const durationMinutes =
      pathDurations.get(`slug:${slug}`) ?? pathDurations.get(normalizeTitle(meta.title_en)) ?? null;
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
      lesson_count: outlinePublic ? lessons.length || null : null,
      ...durationFields(durationMinutes),
      access: "login-required",
      outline_public: outlinePublic,
      curriculum,
      ...(learningObjectives.length ? { learning_objectives: learningObjectives } : {}),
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
    total_duration_minutes: courseRecords.reduce((sum, c) => sum + (c.duration_minutes || 0), 0),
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