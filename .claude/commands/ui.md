# /ui：UI/UX 设计系统

**定位**：在 `/dev` **之前**运行，产出设计系统文档和视觉规范，供 `/dev` 落地实现时读取。**不直接写业务代码**。

**触发条件**：项目含前端（Web / 移动端 / 全栈）。纯后端 / CLI / API 服务跳过此阶段。

**前置动作**：
- 读取 `Product-Spec.md` 的 UI 布局章节（不存在则提示先执行 `/prd`）
- 读取 `docs/architecture/tech-stack.md`（如存在）确认前端技术栈
- 读取 `.claude/memory/CONTEXT.md` 获取技术栈信息

**执行**：读取并按照 `.claude/skills/ui-ux-pro-max/SKILL.md` 的流程执行。

**调用 `ui-designer` agent**（本模板内置）负责设计系统生成与规范产出。

---

## 工作流

### Step 1：分析视觉需求

从 `Product-Spec.md` 和对话中提取：
- 产品类型（SaaS / 电商 / 作品集 / 后台 / 落地页 / 移动 App）
- 风格关键词（极简 / 专业 / 活泼 / 暗色）
- 行业（医疗 / 金融 / 教育 / 游戏等）
- 技术栈（React / Next.js / Vue / Tailwind / shadcn/ui）

### Step 2：生成设计系统

按 `ui-ux-pro-max` skill 的指引，产出：
- 风格方向（Minimalism / Bento / Glassmorphism 等）
- 色板（主色 / 辅色 / 背景 / 文字，含 hex）
- 字体（标题字体 / 正文字体 / 代码字体）
- 组件规范（按钮 / 卡片 / 表单 / 导航等样式标准）
- 关键交互规则（hover / focus / 过渡时长 / 响应式断点）

### Step 3：产出设计文档（交付给 `/dev`）

**必须产出以下文件**（`/dev` 会读取）：

| 文件 | 内容 |
|------|------|
| `docs/design-system/MASTER.md` | 整体设计系统摘要（色板 / 字体 / 间距 / 圆角 / 阴影）|
| `docs/design-system/components.md` | 组件级规范（Button / Card / Input / Modal 等）|
| `docs/design-system/pages/[页面名].md`（可选）| 页面级布局规范，含 ASCII 线框或 HTML 原型链接 |

**MASTER.md 模板**：
```markdown
# 设计系统

## 风格方向
[风格名 + 一句话描述]

## 色板
| 用途 | Light | Dark |
|------|-------|------|
| 主色 | `#xxxxxx` | `#xxxxxx` |
| 辅色 | `#xxxxxx` | `#xxxxxx` |
| 背景 | `#xxxxxx` | `#xxxxxx` |
| 正文 | `#xxxxxx` | `#xxxxxx` |
| 辅助文字 | `#xxxxxx` | `#xxxxxx` |

## 字体
- 标题：[字体名] / font-weight 700-800 / clamp(1.5rem, 4vw, 3rem)
- 正文：[字体名] / 1rem / line-height 1.6-1.75 / max-width 65ch
- 代码：[字体名]

## 间距 & 圆角
- 容器最大宽度：max-w-6xl / max-w-7xl（同页面统一）
- 内边距：按 4 / 6 / 8 / 12 / 16 递进
- 圆角：[规范]
- 阴影：[规范]

## 关键交互
- Hover 过渡：150-300ms，使用 transform/opacity
- Focus：focus-visible 可见 ring
- 禁用动效：尊重 prefers-reduced-motion

## 响应式断点
375 / 768 / 1024 / 1440px

## 无障碍底线
- 文字对比度 ≥ 4.5:1
- 触控目标 ≥ 44×44px
- 语义化 HTML（<button> <a> <nav> <main>）
- icon-only 按钮必须有 aria-label
```

---

## 不做的事

- ❌ **不写业务组件代码**（那是 `/dev` 的职责）
- ❌ **不搭建项目脚手架**（那是 `/dev` 的职责）
- ❌ **不安装业务依赖**（那是 `/dev` 的职责）
- ✅ 可以产出 HTML 原型 demo（仅设计稿用途，不进生产代码库）

---

## 强制规范（`/dev` 实现时必须遵守）

| 规则 | 内容 |
|------|------|
| 图标 | SVG（Lucide / Heroicons / Simple Icons），禁用 emoji |
| cursor-pointer | 所有可点击元素必须添加 |
| 过渡时长 | 150-300ms，使用 transform / opacity / background |
| 对比度 | Light mode 正文 ≥ 4.5:1（`#0F172A` / `#475569`） |
| focus 状态 | `focus-visible` 可见 |
| 响应式 | 375 / 768 / 1024 / 1440px 均测试 |
| 品牌 Logo | 从 simpleicons.org 获取官方 SVG |
| 图标集 | 同页面同图标库，viewBox 24×24 |
| 语义化 HTML | `<button>` / `<a>` / `<nav>` / `<main>` |

---

**完成后必须**：

更新 `.claude/memory/CONTEXT.md`：
- 设计系统路径（`docs/design-system/MASTER.md`）
- 风格方向
- 调色板摘要

**下一步**：→ `/plan`（拆实施计划）→ `/dev`（读取 `docs/design-system/` 按规范落地）
