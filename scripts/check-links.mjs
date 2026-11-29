#!/usr/bin/env node
// 校验构建产物站内链接（0 死链）与 10 个 source_url 可达性。
// 用法：node scripts/check-links.mjs [--offline]
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "docs", ".vitepress", "dist");
const base = "/claude-fde/";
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
  for (const file of htmlFiles) {
    const html = await fs.readFile(file, "utf8");
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (!href.startsWith(base)) continue;
      const target = resolveTarget(href);
      if (!target || checked.has(target)) continue;
      checked.add(target);
      try {
        await fs.access(target);
      } catch {
        missing.push(`${path.relative(dist, file)} -> ${href}`);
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
    try {
      const res = await fetch(url, { method: "HEAD", redirect: "follow" });
      const ok = res.status >= 200 && res.status < 400;
      console.log(`[check-links] ${ok ? "OK " : "BAD"} ${res.status} ${url}`);
      if (!ok) failures++;
    } catch (err) {
      console.log(`[check-links] BAD ${url} (${err.message})`);
      failures++;
    }
  }
  if (failures) process.exit(1);
}

main().catch((err) => {
  console.error(`[check-links] ${err.message}`);
  process.exit(1);
});