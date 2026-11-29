import { defineConfig } from "vitepress";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// base 单一来源：与 scripts/build-content.mjs、scripts/check-links.mjs 共用 site.config.mjs。
import { SITE_BASE } from "../../site.config.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "../../data");

const pathData = JSON.parse(readFileSync(resolve(dataDir, "path.json"), "utf8"));
const courses = pathData.course_slugs.map((slug) =>
  JSON.parse(readFileSync(resolve(dataDir, "courses", `${slug}.json`), "utf8"))
);

const zhSidebar = [
  {
    text: "学习路径",
    items: [
      { text: "路径总览", link: "/" },
      { text: "全部课程", link: "/courses/" },
      { text: "术语表", link: "/glossary" },
      { text: "版权声明", link: "/notice" }
    ]
  },
  {
    text: "课程（按顺序）",
    items: courses.map((c) => ({
      text: `${c.order}. ${c.title_zh}`,
      link: `/courses/${c.slug}`
    }))
  }
];

const enSidebar = [
  {
    text: "Learning path",
    items: [
      { text: "Overview", link: "/en/" },
      { text: "All courses", link: "/en/courses/" },
      { text: "Glossary", link: "/en/glossary" },
      { text: "Copyright", link: "/en/notice" }
    ]
  },
  {
    text: "Courses (in order)",
    items: courses.map((c) => ({
      text: `${c.order}. ${c.title_en}`,
      link: `/en/courses/${c.slug}`
    }))
  }
];

const footerZh = {
  message: "内容来源：Anthropic Education × Skilljar，版权归 Anthropic PBC 所有；本站为非官方中文学习索引，仅供学习参考。",
  copyright: "Copyright © 2026 hu-qi · 非官方翻译 · <a href=\"/claude-fde/notice.html\">版权声明</a>"
};

const footerEn = {
  message: "Source: Anthropic Education × Skilljar. Copyright Anthropic PBC. Unofficial study index for learning reference only.",
  copyright: "Copyright © 2026 hu-qi · Unofficial translation · <a href=\"/claude-fde/en/notice.html\">Notice</a>"
};

export default defineConfig({
  lang: "zh-CN",
  title: "Claude FDE 中文教程",
  titleTemplate: ":title · Claude FDE 中文教程",
  description:
    "Claude Forward Deployed Engineer 学习路径中文教程：10 门课程的结构化导读、课时大纲与原文链接。",
  base: SITE_BASE,
  head: [
    ["meta", { name: "theme-color", content: "#c15f3c" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:title", content: "Claude FDE 中文教程" }],
    ["link", { rel: "icon", href: "/claude-fde/favicon.svg", type: "image/svg+xml" }]
  ],
  locales: {
    root: {
      label: "简体中文",
      lang: "zh-CN",
      title: "Claude FDE 中文教程",
      description: "Claude Forward Deployed Engineer 学习路径中文教程：10 门课程导读与课时大纲。",
      themeConfig: {
        nav: [
          { text: "首页", link: "/" },
          { text: "全部课程", link: "/courses/" },
          { text: "术语表", link: "/glossary" },
          { text: "English", link: "/en/" }
        ],
        sidebar: zhSidebar,
        outline: { level: [2, 3], label: "本页目录" },
        docFooter: { prev: "上一页", next: "下一页" },
        lastUpdated: { text: "最后更新于" },
        footer: footerZh,
        search: {
          provider: "local",
          options: {
            locales: {
              root: {
                translations: {
                  button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
                  modal: {
                    noResultsText: "未找到相关结果",
                    resetButtonTitle: "清除查询",
                    footer: { selectText: "选择", navigateText: "切换", closeText: "关闭" }
                  }
                }
              },
              en: {
                translations: {
                  button: { buttonText: "Search", buttonAriaLabel: "Search" },
                  modal: {
                    noResultsText: "No results found",
                    resetButtonTitle: "Reset search",
                    footer: { selectText: "to select", navigateText: "to navigate", closeText: "to close" }
                  }
                }
              }
            }
          }
        }
      }
    },
    en: {
      label: "English",
      lang: "en-US",
      link: "/en/",
      title: "Claude FDE Guide",
      description:
        "A structured guide to the Claude Forward Deployed Engineer learning path: ten courses, outlines and source links.",
      themeConfig: {
        nav: [
          { text: "Home", link: "/en/" },
          { text: "All courses", link: "/en/courses/" },
          { text: "Glossary", link: "/en/glossary" },
          { text: "中文", link: "/" }
        ],
        sidebar: enSidebar,
        outline: { level: [2, 3], label: "On this page" },
        docFooter: { prev: "Previous", next: "Next" },
        lastUpdated: { text: "Last updated" },
        footer: footerEn,
        search: {
          provider: "local",
          options: {
            locales: {
              en: {
                translations: {
                  button: { buttonText: "Search", buttonAriaLabel: "Search" },
                  modal: {
                    noResultsText: "No results found",
                    resetButtonTitle: "Reset search",
                    footer: { selectText: "to select", navigateText: "to navigate", closeText: "to close" }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  themeConfig: {
    logo: "/logo.svg",
    siteTitle: "Claude FDE 中文教程",
    socialLinks: [{ icon: "github", link: "https://github.com/hu-qi/claude-fde" }],
    darkModeSwitchLabel: "外观",
    returnToTopLabel: "回到顶部",
    langMenuLabel: "切换语言"
  }
});