// 中文翻译与术语表。格式：slug -> { title_zh, tagline_zh, summary_zh, points_zh, points_en, lessons_zh }
// lessons_zh 以英文原始标题为键，值为中文标题；同一英文标题在课程内复用同一译文。
export const glossary = {
  "Agent": "Agent（智能体）",
  "Claude Code": "Claude Code（Anthropic 的终端 AI 编程助手）",
  "MCP": "MCP（Model Context Protocol，模型上下文协议）",
  "Skill": "Skill（可复用的技能包）",
  "Skills": "Skills（可复用的技能包）",
  "Hook": "Hook（事件钩子）",
  "Hooks": "Hooks（事件钩子）",
  "Subagent": "Subagent（子智能体）",
  "Subagents": "Subagents（子智能体）",
  "Context Window": "Context Window（上下文窗口）",
  "Token": "Token（模型处理文本的基本单位）",
  "4D Framework": "4D 框架（Delegation 委派、Description 描述、Discernment 辨别、Diligence 尽责）"
};

export const courses = {
  "ai-capabilities-and-limitations": {
    title_zh: "AI 能力与局限",
    tagline_zh: "一门讲清 AI 如何工作的入门课程。",
    summary_zh:
      "本课程帮助学习者建立现代生成式 AI 系统行为方式的思维模型，理解它为什么会有这些表现。它是 4D 框架课程的配套内容：4D 框架讲人的能力（委派、描述、辨别、尽责），本课程讲这些能力所应对的机器特性。学完后，面对意外的 AI 输出，你能判断它属于哪一类“意外”、任务落在能力—局限连续体的哪个位置，并给出有针对性的修正。",
    points_zh: [
      "理解“下一个 Token 预测”如何塑造模型行为",
      "认识知识、工作记忆与可控性三大机器特性",
      "用能力—局限连续体定位任务风险",
      "针对不同类型的意外输出采取对应修正策略"
    ],
    points_en: [
      "Understand how next-token prediction shapes model behavior",
      "Recognize the three machine properties: knowledge, working memory, and steerability",
      "Use the capability-to-limitation continuum to gauge task risk",
      "Apply targeted fixes to different kinds of unexpected output"
    ],
    lessons_zh: {
      "Getting started": "入门",
      "Intro to AI Capabilities and Limitations": "课程导读：AI 能力与局限",
      "What We Mean by AI": "我们所说的 AI 指什么",
      "How AI Gets Its Character": "AI 的“性格”从何而来",
      "Next Token Prediction": "下一个 Token 预测",
      "Try it out": "动手试一试",
      "Knowledge": "知识",
      "Working Memory": "工作记忆",
      "Steerability": "可控性",
      "Putting it all together and next steps": "融会贯通与下一步",
      "When Properties Collide": "当特性相互碰撞",
      "Next Steps": "下一步",
      "Course Quiz": "课程测验"
    }
  },
  "ai-fluency-for-builders": {
    title_zh: "面向构建者的 AI 素养",
    tagline_zh: "帮助构建者提升 AI 素养，在提高影响力与效率的同时，守住从问题到交付的完整责任。",
    summary_zh:
      "本课程面向产品、工程与创客等构建者，帮助其以清晰的判断和目的感使用 AI，从而放大所创造的价值。课程基于 4D 框架（委派、描述、辨别、尽责），并结合构建者的真实任务——从界定客户问题到交付产品——展开讲解。课程与 CodePath 合作开发，取材于对工程师和产品构建者的调研，讨论他们在采用 AI 时的真实需求、顾虑与期待。",
    points_zh: [
      "掌握 4D 框架并应用到构建者的日常任务",
      "把 AI 能力与局限纳入技术选型与方案判断",
      "提升对代码与用户体验的辨别力",
      "为自己交付的成果承担最终责任"
    ],
    points_en: [
      "Apply the 4D Framework to everyday builder tasks",
      "Factor AI capabilities and limitations into technology and design decisions",
      "Sharpen discernment for both code and user experience",
      "Take final responsibility for the solutions you ship"
    ],
    lessons_zh: {
      "Introduction and AI Fluency framework": "导论与 AI 素养框架",
      "Welcome to AI Fluency for builders": "欢迎来到面向构建者的 AI 素养",
      "The 4D Framework": "4D 框架",
      "How AI works": "AI 如何工作",
      "AI capabilities & limitations": "AI 能力与局限",
      "The 4D framework for builders": "面向构建者的 4D 框架",
      "Delegation & the builder's toolkit": "委派与构建者工具箱",
      "Description & building great things": "描述与构建优秀产品",
      "Discernment for builders": "构建者的辨别力",
      "Discernment for code": "代码辨别力",
      "Discernment for user experience": "用户体验辨别力",
      "Tying it all together": "融会贯通",
      "Stand behind what you build": "为你交付的成果负责",
      "Wrapping up": "收尾",
      "Closure & looking forward": "总结与展望",
      "Course quiz": "课程测验"
    }
  },
  "claude-platform-model-foundations": {
    title_zh: "Claude 平台与模型基础",
    tagline_zh: "在写下第一个提示之前，先掌握决定每次 Claude 会话质量上限的四个决策：入口、能力特性、模型与上下文。",
    summary_zh:
      "对于重复性工作、团队项目和需要高质量评审的交付物，写提示之前的特性决策决定了会话输出的质量上限。本模块建立前四个决策的框架：选择哪个入口、启用哪些能力特性、选用哪个模型，以及如何在一个会话中管理上下文。源站未公开本模块的课时大纲，以下为公开的学习目标。",
    points_zh: [
      "为给定的专业任务选择合适的 Claude 入口与功能集",
      "区分 Haiku、Sonnet 与 Opus 的能力特征与任务适配",
      "依据质量、速度与吞吐量权衡选择模型",
      "管理上下文限制，并用记忆功能保持跨会话连续性"
    ],
    points_en: [
      "Select the appropriate Claude entry point and feature set for a given professional task",
      "Differentiate Haiku, Sonnet, and Opus by capability characteristics and task fit",
      "Choose a model by weighing quality, speed, and throughput",
      "Manage context limits and use memory features for cross-session continuity"
    ],
    lessons_zh: {
      "为给定的专业任务选择合适的 Claude 入口与功能集": "为给定的专业任务选择合适的 Claude 入口与功能集",
      "区分 Haiku、Sonnet 与 Opus 的能力特征与任务适配": "区分 Haiku、Sonnet 与 Opus 的能力特征与任务适配",
      "依据质量、速度与吞吐量权衡选择模型": "依据质量、速度与吞吐量权衡选择模型",
      "管理上下文限制，并用记忆功能保持跨会话连续性": "管理上下文限制，并用记忆功能保持跨会话连续性"
    }
  },
  "claude-platform-101": {
    title_zh: "Claude 平台入门",
    tagline_zh: "从零开始学习在 Claude 平台上构建应用，无论你只调过几次 API，还是只在聊天窗口里用过 Claude。",
    summary_zh:
      "在浏览器里与 Claude 聊天，和把 Claude 构建进可交付的产品，中间隔着一大段距离：聊天回答完一个问题就结束，而应用会发送结构化请求、赋予模型工具、让它作用于真实系统，并为单个或海量用户持续运行这个循环。本课程从第一性原理讲起：一次 API 请求包含什么、Agent 循环是什么、上下文窗口如何限制 Claude 能看到的信息。你将发出第一个请求并读懂响应，为任务选择合适的模型（Opus、Sonnet 或 Haiku），亲手搭建 Agent 循环，并把 Agent 扩展到内置工具、Skills、MCP 服务器与托管 Agent。",
    points_zh: [
      "发出第一次 API 调用并读懂结构化响应",
      "依据成本与延迟权衡选择 Opus、Sonnet、Haiku",
      "亲手实现 Agent 循环，理解工具调用与思考机制",
      "用内置工具、Skills、MCP 与托管 Agent 扩展能力"
    ],
    points_en: [
      "Make your first API call and read the structured response",
      "Choose between Opus, Sonnet, and Haiku by weighing cost and latency",
      "Implement the agent loop and understand tool use and thinking",
      "Extend agents with built-in tools, Skills, MCP, and managed agents"
    ],
    lessons_zh: {
      "What is the Claude Platform?": "Claude 平台是什么",
      "Your first API call": "你的第一次 API 调用",
      "Choosing the right model": "选择合适的模型",
      "Teaching your Agent": "教会你的 Agent",
      "The agent loop explained": "Agent 循环详解",
      "What is tool use?": "什么是工具调用（tool use）",
      "What is thinking?": "什么是思考（thinking）",
      "Extending your Agent": "扩展你的 Agent",
      "Built-in tools": "内置工具",
      "Skills": "Skills",
      "MCP": "MCP",
      "Context management": "上下文管理",
      "Managed Agents": "托管 Agent",
      "What are managed agents?": "什么是托管 Agent",
      "Building your first managed agent": "构建你的第一个托管 Agent",
      "Building with Claude Code": "用 Claude Code 构建",
      "Quiz": "测验",
      "Claude Platform 101 Quiz": "Claude 平台入门测验"
    }
  },
  "claude-code-101": {
    title_zh: "Claude Code 入门",
    tagline_zh: "学习如何在日常开发工作流中高效使用 Claude Code。",
    summary_zh:
      "本课程面向刚入行的开发者，以及尚未接触过 AI 编程 Agent 的资深工程师。课程从安装讲到高级定制，覆盖 Claude Code 的完整上手路径，帮助你把它真正融入日常开发流程：理解 AI 编程 Agent 与聊天式 AI 工具的区别，发出第一个提示，掌握“探索 → 规划 → 编码 → 提交”的工作流，并通过 CLAUDE.md、子 Agent、Skills、MCP 与 Hooks 定制自己的环境。",
    points_zh: [
      "说明 AI 编程 Agent 与聊天式 AI 工具的区别",
      "安装 Claude Code 并完成第一个提示",
      "掌握 explore → plan → code → commit 日常流程",
      "用 CLAUDE.md、Subagents、Skills、MCP、Hooks 定制工作流"
    ],
    points_en: [
      "Explain how AI coding agents differ from chat-based AI tools",
      "Install Claude Code and complete your first prompt",
      "Use the explore → plan → code → commit daily workflow",
      "Customize your workflow with CLAUDE.md, subagents, Skills, MCP, and Hooks"
    ],
    lessons_zh: {
      "What is Claude Code?": "什么是 Claude Code",
      "How Claude Code works": "Claude Code 如何工作",
      "Your first prompt": "你的第一个提示",
      "Installing Claude Code": "安装 Claude Code",
      "Daily workflows": "日常工作流",
      "The explore → plan → code → commit workflow": "explore → plan → code → commit 工作流",
      "Context management": "上下文管理",
      "Code review": "代码审查",
      "Customizing Claude Code": "定制 Claude Code",
      "The CLAUDE.md file": "CLAUDE.md 文件",
      "Subagents": "Subagents（子智能体）",
      "Skills": "Skills",
      "MCP": "MCP",
      "Hooks": "Hooks",
      "Quiz": "测验",
      "Course quiz": "课程测验"
    }
  },
  "claude-code-in-action": {
    title_zh: "Claude Code 实战",
    tagline_zh: "运行长时间、无需盯守且值得信赖的 Claude Code 会话：引导、配置、自动化并验证结果。",
    summary_zh:
      "本课程教你让 Claude 超越“快速小任务”，并信任它交付的结果。你将学会界定并引导长会话、写出 Claude 真正会遵循的指令、强制不可跳过的规则、把工作交给无人值守与定时运行，以及在无人盯守时验证它到底做了什么。学完后，你可以把数小时的工作交给 Claude，离开后再检查它做了什么、是否可靠。",
    points_zh: [
      "用计划模式与压缩策略引导长时间会话",
      "写出 Claude 会持续遵循的 CLAUDE.md 与验证型 Skills",
      "用权限模式与 Hooks 强制执行不可跳过的规则",
      "通过定时任务、GitHub Actions 与插件实现自动化并验证结果"
    ],
    points_en: [
      "Steer long-running sessions with plan mode and compaction strategies",
      "Write CLAUDE.md files and verification Skills that Claude keeps following",
      "Enforce non-skippable rules with permission modes and Hooks",
      "Automate and verify results with scheduled tasks, GitHub Actions, and plugins"
    ],
    lessons_zh: {
      "Steer the Work": "掌控工作",
      "Steering Long Sessions": "引导长会话",
      "Configure Claude": "配置 Claude",
      "A CLAUDE.md That Follows": "让 CLAUDE.md 真正被遵循",
      "Verification Skills": "验证型 Skills",
      "Permission Modes": "权限模式",
      "Hooks": "Hooks",
      "Automate Repeat Work": "自动化重复工作",
      "Scheduled tasks and headless": "定时任务与无头（headless）运行",
      "GitHub Actions and Code Review": "GitHub Actions 与代码审查",
      "Verify and Share": "验证与分享",
      "Trust It: Verifying Unsupervised Runs": "信任它：验证无人值守运行",
      "Plugins": "Plugins（插件）",
      "Quiz": "测验",
      "Course Quiz": "课程测验"
    }
  },
  "introduction-to-model-context-protocol": {
    title_zh: "Model Context Protocol 入门",
    tagline_zh: "用 Python 从零构建 Model Context Protocol 服务器与客户端，掌握 MCP 的三大核心原语——工具、资源与提示。",
    summary_zh:
      "本课程系统讲解 Model Context Protocol（MCP），重点是用 Python SDK 同时构建 MCP 服务器与客户端。你将学习 MCP 的三大核心原语——工具（tools）、资源（resources）和提示（prompts），理解它们如何与 Claude 结合，从而无需编写大量集成代码就能构建强大的应用。课程还涵盖 MCP 架构如何把工具定义与执行负担从你的服务器转移到专门的 MCP 服务器，以及 MCP 与传输方式无关的通信系统和客户端/服务器之间的消息类型。",
    points_zh: [
      "理解 MCP 架构与三大核心原语",
      "用 Python SDK 搭建并检查 MCP 服务器",
      "实现 MCP 客户端并调用工具、资源与提示",
      "掌握与传输方式无关的消息通信模型"
    ],
    points_en: [
      "Understand the MCP architecture and its three core primitives",
      "Build and inspect an MCP server with the Python SDK",
      "Implement an MCP client that calls tools, resources, and prompts",
      "Master the transport-agnostic message model"
    ],
    lessons_zh: {
      "Introduction": "导论",
      "Welcome to the course": "欢迎来到本课程",
      "Introducing MCP": "MCP 简介",
      "MCP clients": "MCP 客户端",
      "Hands-on with MCP servers": "MCP 服务器实战",
      "Project setup": "项目初始化",
      "Defining tools with MCP": "用 MCP 定义工具",
      "The server inspector": "服务器检查器",
      "Course satisfaction survey": "课程满意度调查",
      "Connecting with MCP clients": "连接 MCP 客户端",
      "Implementing a client": "实现客户端",
      "Defining resources": "定义资源",
      "Accessing resources": "访问资源",
      "Defining prompts": "定义提示",
      "Prompts in the client": "客户端中的提示",
      "Assessment and wrap Up": "评估与收尾",
      "Final assessment on MCP": "MCP 最终评估",
      "MCP review": "MCP 回顾"
    }
  },
  "introduction-to-agent-skills": {
    title_zh: "Agent Skills 入门",
    tagline_zh: "在 Claude Code 中构建、配置并分享 Skills——让 Claude 在合适的任务、合适的时机自动应用的可复用 Markdown 指令。",
    summary_zh:
      "本课程帮你告别重复交代，把要求一次性“教”给 Claude。你将了解 Skills 是什么，以及它与 CLAUDE.md、Hooks、Subagents 等其他 Claude Code 定制方式的区别；从零创建第一个 Skill，编写 SKILL.md frontmatter、设计能可靠触发匹配的描述并组织技能目录。进一步，你会学习如何把 Skills 提交到仓库与团队共享、通过插件更广泛地分发、用企业管理设置在全组织部署，并将 Skills 接入自定义 Subagent 以实现隔离执行，同时排查常见问题。",
    points_zh: [
      "说清 Skills 与 CLAUDE.md、Hooks、Subagents 的差异",
      "从零创建并配置单文件与多文件 Skill",
      "通过仓库、插件与企业管理设置分享与分发 Skills",
      "将 Skills 接入 Subagent 并排查常见问题"
    ],
    points_en: [
      "Explain how Skills differ from CLAUDE.md, Hooks, and subagents",
      "Create and configure single-file and multi-file Skills from scratch",
      "Share and distribute Skills via repositories, plugins, and enterprise settings",
      "Wire Skills into subagents and troubleshoot common issues"
    ],
    lessons_zh: {
      "What are skills?": "什么是 Skills",
      "Creating your first skill": "创建你的第一个 Skill",
      "Configuration and multi-file skills": "配置与多文件 Skills",
      "Skills vs. other Claude Code features": "Skills 与其他 Claude Code 特性的区别",
      "Sharing skills": "分享 Skills",
      "Troubleshooting skills": "排查 Skills 常见问题"
    }
  },
  "delivery-methodology": {
    title_zh: "交付方法论",
    tagline_zh: "技术部署只是较容易的部分。本课程覆盖完整交付方法论：筛选用例、设计试点、建立基线、管理采用、赋能布道者，并提前规避导致项目失败的模式。",
    summary_zh:
      "本课程讲的是“交付项目”本身，而不只是工具。决定一次 Claude Code 激活能否成功、能否拿出值得向高管汇报的成果，靠的是方法论；技术工作只是入场券。课程从用例识别与筛选讲起，引入本学习路径中最有价值的区分之一：结构性收益与边际收益。边际收益是同样的工作跑得更快，是真实的生产力提升，但很难在 30 天窗口内支撑 CIO 级别的商业论证；结构性收益则是工作单元本身发生改变，例如原本需要 4 人 6 周的任务变成 2 人 2 周，这在第 30 天之前就可衡量、在汇报时也站得住脚。",
    points_zh: [
      "识别并筛选用例，区分结构性收益与边际收益",
      "设计试点、采集基线并衡量 ROI",
      "分阶段推广并管理变革与内部布道者",
      "提前规避常见失败模式，落地 30 天激活计划"
    ],
    points_en: [
      "Identify and qualify use cases, separating structural from marginal ROI",
      "Design pilots, capture baselines, and measure ROI",
      "Roll out in phases while managing change and internal champions",
      "Preempt common failure modes and deliver a 30-day activation plan"
    ],
    lessons_zh: {
      "Use case identification and qualification": "用例识别与筛选",
      "Pilot design": "试点设计",
      "ROI measurement": "ROI 衡量",
      "Phased rollout and change management": "分阶段推广与变革管理",
      "Champion enablement and internal documentation": "内部布道者赋能与文档沉淀",
      "Preempting common failure modes": "预防常见失败模式",
      "30-day Claude Code activation": "30 天 Claude Code 激活计划"
    }
  },
  "driving-enterprise-adoption-of-claude": {
    title_zh: "推动企业采用 Claude",
    tagline_zh: "学习最成功的企业客户用来推动组织转型的三阶段框架——从技术配置到持续的 AI 采用。",
    summary_zh:
      "在企业中成功落地 Claude 需要战略性的变革管理，把技术部署转化为可衡量的业务成果。本课程为实施负责人提供推动组织持续采用 AI 所需的框架与工具，并包含可立即使用的资源，例如技术配置清单、针对组织特点的采用策略模板等。课程以“激活—加速—扩展”三阶段为主线，覆盖组建成功团队、开通 Claude、营造变革文化、组织赋能、建立卓越中心、持续开展培训培训者、衡量影响并迭代等关键动作。",
    points_zh: [
      "用“激活—加速—扩展”三阶段框架规划企业落地",
      "组建成功团队并完成 Claude 开通与预配置",
      "建立卓越中心与持续的培训培训者机制",
      "衡量影响、庆祝成果并迭代扩展新用例"
    ],
    points_en: [
      "Plan enterprise rollout with the Activation–Acceleration–Expansion framework",
      "Assemble a success team and complete Claude provisioning",
      "Build a Center of Excellence and sustain train-the-trainer enablement",
      "Measure impact, celebrate wins, and iterate into new use cases"
    ],
    lessons_zh: {
      "Introduction": "导论",
      "Welcome to Claude for Enterprise": "欢迎使用 Claude for Enterprise",
      "Phase 1: 'Activation'": "阶段一：激活",
      "What is the 'Activation' phase?": "什么是“激活”阶段",
      "Administrative Pre-work: Assembling Your Success Team": "行政准备：组建你的成功团队",
      "Provisioning Claude": "开通 Claude",
      "Creating a culture for successful change management": "营造利于变革管理的文化",
      "Enabling your organization": "为组织赋能",
      "Launch 🚀": "正式上线 🚀",
      "Phase 2: 'Acceleration'": "阶段二：加速",
      "What is the 'Acceleration' phase?": "什么是“加速”阶段",
      "Building a Center of Excellence": "建立卓越中心（CoE）",
      "Continuous Train the Trainer Enablement": "持续开展“培训培训者”",
      "Phase 3: 'Expansion'": "阶段三：扩展",
      "What is the 'Expansion' phase?": "什么是“扩展”阶段",
      "Measure impact, celebrate, and iterate": "衡量影响、庆祝成果并持续迭代",
      "Exploring new products and use cases": "探索新产品与新用例",
      "Wrap up and thank you": "收尾与致谢"
    }
  }
};

// 源站未公开课时大纲的课程，补充公开学习目标作为课程大纲来源
export const fallbackOutline = {
  "claude-platform-model-foundations": [
    {
      zh: "为给定的专业任务选择合适的 Claude 入口与功能集",
      en: "Select the appropriate Claude entry point and feature set for a given professional task"
    },
    {
      zh: "区分 Haiku、Sonnet 与 Opus 的能力特征与任务适配",
      en: "Differentiate Haiku, Sonnet, and Opus models by their capability characteristics and task fit"
    },
    {
      zh: "依据质量、速度与吞吐量权衡选择模型",
      en: "Match model selection to task requirements, including quality, speed, and volume trade-offs"
    },
    {
      zh: "管理上下文限制，并用记忆功能保持跨会话连续性",
      en: "Manage context limitations and use memory features to maintain continuity across sessions"
    }
  ]
};