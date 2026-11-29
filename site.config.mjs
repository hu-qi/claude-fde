// 站点部署路径（GitHub Pages 项目站点）的唯一来源。
// 修改 base 时只改这一处：scripts/build-content.mjs、scripts/check-links.mjs、
// docs/.vitepress/config.mts 均引用本文件，避免多处硬编码导致线上 404。
export const SITE_BASE = "/claude-fde/";