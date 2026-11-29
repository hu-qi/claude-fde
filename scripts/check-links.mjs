#!/usr/bin/env node
// 校验构建产物站内链接（0 死链）与 10 个 source_url 可达性。
// 用法：node scripts/check-links.mjs [--offline]
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
// base 单一来源：与 docs/.vitepress/config.mts、scripts/build-content.mjs 共用 site.config.mjs。
import { SITE_BASE } from "../site.config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "docs", ".vitepress", "dist");
const base = SITE_BASE;
const offline = process.argv.includes("--offline");

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

function resolveTarget(href) {
  let clean = href.split("#")[0].split("?")[0];
  if (!clean.startsWith(base)) return null;
  clean = clean.slice(base.length);
  if (clean === "" ) clean = "index.html";
  if (clean.endsWith("/")) clean += "index.html";
  if (!path.extname(clean)) clean += ".html";
  return path.join(dist, clean);
}

// 站内绝对链接（以单个 / 开头）必须带 base 前缀，否则 Pages 部署后会跳到站点根导致 404。
function isInternalAbsolute(href) {
  return href.startsWith("/") && !href.startsWith("//");
}

async function main() {
  let htmlFiles = [];
  try {
    for await (const f of walk(dist)) if (f.endsWith(".html")) htmlFiles.push(f);
  } catch {
    console.error(`[check-links] dist not found: ${dist}. Run "pnpm build" first.`);
    process.exit(1);
  }

  const missing = [];
  const checked = new Set();
  const missingBase = new Set();
  for (const file of htmlFiles) {
    const html = await fs.readFile(file, "utf8");
    // 同时校验 href 与 src（图片/脚本等资源同样可能因缺 base 前缀而 404）。
    const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      if (!isInternalAbsolute(ref)) continue;
      const target = resolveTarget(ref);
      if (!target) {
        if (!missingBase.has(ref)) {
          missingBase.add(ref);
          missing.push(`${path.relative(dist, file)} -> ${ref} (missing base prefix "${base}")`);
        }
        continue;
      }
      if (checked.has(target)) continue;
      checked.add(target);
      try {
        await fs.access(target);
      } catch {
        missing.push(`${path.relative(dist, file)} -> ${ref}`);
      }
    }
  }

  if (missing.length) {
    console.error(`[check-links] ${missing.length} dead internal link(s):`);
    for (const m of missing) console.error(`  - ${m}`);
    process.exit(1);
  }
  console.log(`[check-links] internal links OK (${checked.size} unique targets, ${htmlFiles.length} pages)`);

  if (offline) {
    console.log("[check-links] source URL check skipped (--offline)");
    return;
  }

  const pathData = JSON.parse(await fs.readFile(path.join(root, "data", "path.json"), "utf8"));
  const urls = [pathData.source_url];
  for (const slug of pathData.course_slugs) {
    const c = JSON.parse(await fs.readFile(path.join(root, "data", "courses", `${slug}.json`), "utf8"));
    urls.push(c.source_url);
  }
  let failures = 0;
  for (const url of urls) {
    // 源站偶发连接抖动（同一 URL 单测可稳定 200），重试 1 次再判失败，避免 CI 假阴性。
    let ok = false;
    let detail = "";
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await fetch(url, { method: "HEAD", redirect: "follow" });
        ok = res.status >= 200 && res.status < 400;
        detail = String(res.status);
        if (ok) break;
      } catch (err) {
        detail = err.message;
      }
      if (attempt === 1) await new Promise((r) => setTimeout(r, 500));
    }
    console.log(`[check-links] ${ok ? "OK " : "BAD"} ${detail} ${url}`);
    if (!ok) failures++;
  }
  if (failures) process.exit(1);
}

main().catch((err) => {
  console.error(`[check-links] ${err.message}`);
  process.exit(1);
});