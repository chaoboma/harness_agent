---
name: ui-ux-pro-max
description: "UI/UX design intelligence. 50 styles, 21 palettes, 50 font pairings, 20 charts, 9 stacks (React, Next.js, Vue, Svelte, SwiftUI, React Native, Flutter, Tailwind, shadcn/ui). Actions: plan, build, create, design, implement, review, fix, improve, optimize, enhance, refactor, check UI/UX code. Projects: website, landing page, dashboard, admin panel, e-commerce, SaaS, portfolio, blog, mobile app, .html, .tsx, .vue, .svelte. Elements: button, modal, navbar, sidebar, card, table, form, chart. Styles: glassmorphism, claymorphism, minimalism, brutalism, neumorphism, bento grid, dark mode, responsive, skeuomorphism, flat design. Topics: color palette, accessibility, animation, layout, typography, font pairing, spacing, hover, shadow, gradient. Integrations: shadcn/ui MCP for component search and examples."
---

# UI/UX Pro Max - 设计智能指南

当用户发起 UI/UX 相关请求时，按以下工作流执行。所有设计决策均由 Claude 直接推理得出，无需外部脚本。

---

## 定位（重要）

本 skill 是 `/ui` 指令的执行器，在 `/dev` **之前**运行，职责是**产出设计系统文档和视觉规范**，供 `/dev` 实现时读取。

- ✅ 产出：`docs/design-system/MASTER.md` + 组件规范 + 页面级规范（可选 HTML 原型）
- ❌ 不写业务组件代码、不搭脚手架、不安装业务依赖（这些由 `/dev` 负责）

## 使用时机

- 项目启动阶段：`/design` 完成后，`/dev` 开始前
- 设计新页面 / 组件的规范
- 选择色板、字体排版
- 审查 UI/UX 问题
- 迭代阶段：有视觉层变更时重新产出 / 更新规范

---

## 工作流

### 启动检查

**启动检查**：
- 检测 `Product-Spec.md` 是否存在，存在则读取 UI 布局章节
- 读取 `.claude/memory/CONTEXT.md` 获取已确定的技术栈
- 未指定技术栈时，优先使用 CONTEXT.md 记录的技术选型；若无记录则使用 React + Vite + TypeScript + Tailwind（与 dev-builder 默认一致）

### Step 1：分析需求

从用户请求中提取：
- **产品类型**：SaaS / 电商 / 作品集 / 后台 / 落地页 / 移动 App 等
- **风格关键词**：极简 / 活泼 / 专业 / 优雅 / 暗色 / 玻璃拟态等
- **行业**：医疗 / 金融 / 游戏 / 教育 / 美容 / 企业服务等
- **技术栈**：React / Next.js / Vue / Svelte / Tailwind / shadcn/ui 等（未指定则默认 Tailwind + HTML）

### Step 2：生成设计系统

根据产品类型和行业，从下方设计知识库中选取最匹配的组合：

**2a. 匹配风格（Style）**

| 产品类型 | 推荐风格 | 禁忌 |
|---------|---------|------|
| SaaS / 企业工具 | 极简主义（Minimalism）/ 专业扁平 | 玻璃拟态（过度使用） |
| 创意 / 作品集 | 玻璃拟态 / Bento Grid / 酸性设计 | 过于保守的商务风 |
| 电商 | 扁平设计 / 简洁卡片 | 布鲁塔主义 |
| 医疗 / 健康 | 柔和极简 / 自然色 | 暗黑模式 / 高饱和度 |
| 金融 / 银行 | 专业深色 / 极简 | 卡通 / 活泼风格 |
| 游戏 | 暗黑 + 渐变 / 新拟态 / 赛博 | 过于商务 |
| 美容 / 生活方式 | 柔和粉色 / 奢华极简 / 玫瑰金 | 强烈对比 / 工业风 |
| 教育 | 明亮友好 / 扁平插画风 | 纯暗色 |
| AI / 科技 | 暗色 + 渐变 / 极简未来感 | 过度花哨 |

**2b. 匹配色板（Color Palette）**

| 风格 | 主色 | 辅色 | 背景 | 文字 |
|------|------|------|------|------|
| 极简专业 | `#0F172A`（深蓝灰） | `#3B82F6`（蓝） | `#FFFFFF` | `#0F172A` / `#475569` |
| 暗黑科技 | `#6366F1`（靛紫） | `#8B5CF6`（紫） | `#0A0A0F` | `#F8FAFC` / `#94A3B8` |
| 温暖创意 | `#F97316`（橙） | `#FBBF24`（黄） | `#FFFBF5` | `#1C1917` / `#57534E` |
| 自然健康 | `#10B981`（翠绿） | `#34D399`（浅绿） | `#F0FDF4` | `#064E3B` / `#374151` |
| 奢华美容 | `#BE185D`（玫红） | `#EC4899`（粉） | `#FFF1F2` | `#881337` / `#6B7280` |
| 金融可信 | `#1D4ED8`（深蓝） | `#3B82F6`（蓝） | `#F8FAFC` | `#1E3A5F` / `#475569` |
| 教育友好 | `#7C3AED`（紫） | `#06B6D4`（青） | `#FAFAFA` | `#1F1F2E` / `#6B7280` |
| 游戏赛博 | `#00F5FF`（青） | `#FF0080`（粉红） | `#0D0D1A` | `#E0E7FF` / `#94A3B8` |

**2c. 匹配字体（Typography）**

| 场景 | 标题字体 | 正文字体 | 代码字体 |
|------|---------|---------|---------|
| 企业 / SaaS | Inter / Geist | Inter | JetBrains Mono |
| 科技 / AI | Space Grotesk | Plus Jakarta Sans | Fira Code |
| 奢华 / 美容 | Playfair Display | Lato | — |
| 创意 / 作品集 | Syne / Cabinet Grotesk | DM Sans | — |
| 教育 / 友好 | Nunito / Poppins | Nunito | — |
| 金融 / 严肃 | DM Serif Display | IBM Plex Sans | IBM Plex Mono |
| 游戏 / 极限 | Orbitron / Rajdhani | Roboto Condensed | — |

使用规范：
- 标题：`font-size: clamp(1.5rem, 4vw, 3rem)`，`font-weight: 700-800`
- 正文：`font-size: 1rem`，`line-height: 1.6-1.75`，`max-width: 65ch`
- 每页最多使用 2 种字体

**2d. 输出设计系统摘要**

```
📐 设计系统

产品类型：[类型]
风格：[风格名]
主色：[hex]  辅色：[hex]  背景：[hex]
标题字体：[字体]  正文字体：[字体]
关键效果：[玻璃拟态 / 渐变 / 投影 / 等]
禁忌：[风格禁忌]
```

**必须产出**（`/dev` 会读取并按规范落地，所以这是强制输出）：
- `docs/design-system/MASTER.md` — 整体设计系统摘要（风格 / 色板 / 字体 / 间距 / 圆角 / 阴影 / 关键交互 / 响应式断点 / 无障碍底线）
- `docs/design-system/components.md` — 组件级规范（Button / Card / Input / Modal 等的样式、状态、变体）
- `docs/design-system/pages/[页面名].md`（可选）— 页面级布局规范，含 ASCII 线框或 HTML 原型链接

### Step 3：产出规范文档（不写业务代码）

**本 skill 职责到此为止**。具体的业务组件实现由 `/dev` 读取 `docs/design-system/` 后完成。

允许的额外产出：
- 静态 HTML 原型 demo（放在 `docs/design-system/prototypes/`，仅用于设计稿用途，不进生产代码库）
- 组件样式片段（作为 `docs/design-system/components.md` 的示例代码，不是直接可运行的业务组件）

**不做**：
- ❌ 创建 `src/components/*.tsx` 等业务组件文件
- ❌ 安装 React / Vue / Tailwind 等业务依赖
- ❌ 修改 `package.json` / `vite.config.ts` 等项目配置

下方「强制规范」和「Pre-Delivery Checklist」是**写入 `docs/design-system/MASTER.md` 的规范条款**，供 `/dev` 实现时遵守。

---

## 强制规范（违反即视为 Bug）

### 图标与视觉

| 规则 | 正确 | 错误 |
|------|------|------|
| 禁用 emoji 图标 | SVG（Lucide / Heroicons / Simple Icons） | 🚀 ⚙️ 🎨 作为图标 |
| 稳定 hover 状态 | `color` / `opacity` 过渡 | `scale` 导致布局偏移 |
| 品牌 Logo | 从 simpleicons.org 获取官方 SVG | 自己绘制或猜测路径 |
| 图标尺寸一致 | `viewBox="0 0 24 24"` + `w-6 h-6` | 同页面混用不同尺寸 |

### 交互与光标

| 规则 | 正确 | 错误 |
|------|------|------|
| cursor-pointer | 所有可点击元素加 `cursor-pointer` | 默认光标 |
| Hover 反馈 | 颜色 / 阴影 / 边框变化 | 无任何视觉反馈 |
| 过渡时长 | `transition-all duration-200`（150-300ms） | 超过 500ms 或无过渡 |
| 异步按钮 | 操作中禁用按钮 + loading 态 | 可重复点击 |

### 浅色 / 深色对比度

| 规则 | 正确 | 错误 |
|------|------|------|
| 浅色模式正文 | `#0F172A`（slate-900） | `#94A3B8`（slate-400） |
| 浅色模式辅助文字 | `#475569`（slate-600）最浅 | gray-400 或更浅 |
| 玻璃卡片浅色 | `bg-white/80` 或更高不透明度 | `bg-white/10`（几乎不可见） |
| 浅色模式边框 | `border-gray-200` | `border-white/10`（不可见） |

### 布局与间距

| 规则 | 正确 | 错误 |
|------|------|------|
| 浮动导航 | `top-4 left-4 right-4` 留边距 | `top-0 left-0 right-0` 贴边 |
| 固定导航遮挡 | `pt-[navbar高度]` 补偿 | 内容隐藏在导航后 |
| 容器宽度 | 同页面统一 `max-w-6xl` / `max-w-7xl` | 不同区块混用不同宽度 |

---

## 规则优先级

| 优先级 | 类别 | 影响 |
|--------|------|------|
| 1 | 无障碍（Accessibility） | CRITICAL |
| 2 | 触控 & 交互 | CRITICAL |
| 3 | 性能 | HIGH |
| 4 | 布局 & 响应式 | HIGH |
| 5 | 字体 & 色彩 | MEDIUM |
| 6 | 动效 | MEDIUM |
| 7 | 风格选择 | MEDIUM |
| 8 | 图表 & 数据 | LOW |

### 无障碍（CRITICAL）
- 正文文字对比度 ≥ 4.5:1
- 所有可交互元素有可见 focus ring（`focus-visible`）
- 有意义的图片有 `alt` 描述
- icon-only 按钮有 `aria-label`
- Tab 键顺序与视觉顺序一致
- 表单 input 有对应 `<label>`

### 触控 & 交互（CRITICAL）
- 最小触控目标 44×44px
- 主要操作用 click/tap，不依赖 hover
- 错误提示靠近问题位置展示
- 异步操作期间禁用按钮

### 性能（HIGH）
- 图片使用 WebP + `srcset` + `loading="lazy"`
- 尊重 `prefers-reduced-motion`
- 异步内容预留占位空间，避免布局跳动

### 布局 & 响应式（HIGH）
- viewport meta：`width=device-width, initial-scale=1`
- 移动端正文最小 16px
- 不出现水平滚动条
- z-index 分层：10（内容）/ 20（浮层）/ 30（弹窗）/ 50（Toast）

### 动效（MEDIUM）
- 微交互 150-300ms
- 使用 `transform` / `opacity`，不用 `width` / `height`
- Loading 态用骨架屏或 Spinner

---

## 技术栈实现参考

| 技术栈 | 关键实践 |
|--------|---------|
| `html-tailwind` | Tailwind utility-first，响应式前缀（sm: md: lg:），a11y 属性 |
| `react` | 函数组件 + Hooks，避免不必要重渲染（memo / useMemo） |
| `nextjs` | Image 组件优化，`use client` 最小化，Server Components 优先 |
| `vue` | Composition API，Pinia 状态管理，v-bind class 动态样式 |
| `svelte` | Runes（Svelte 5），`$state` / `$derived`，SvelteKit 路由 |
| `shadcn` | 使用 shadcn/ui 组件，通过 `cn()` 合并 class，主题用 CSS 变量 |
| `react-native` | StyleSheet + Flexbox，最小触控目标 44×44，Platform 差异处理 |
| `flutter` | Widget 树，`ThemeData` 统一样式，MediaQuery 响应式 |

---

## Pre-Delivery Checklist

交付 UI 代码前必须逐项验证：

### 视觉质量
- [ ] 无 emoji 作为图标（全部改用 SVG）
- [ ] 图标集一致（同页面只用一套：Heroicons 或 Lucide）
- [ ] 品牌 Logo 正确（已从 Simple Icons 核查）
- [ ] Hover 不导致布局偏移

### 交互
- [ ] 所有可点击元素有 `cursor-pointer`
- [ ] Hover 有明确视觉反馈
- [ ] 过渡平滑（150-300ms）
- [ ] focus-visible 可见

### 浅色 / 深色模式
- [ ] 浅色模式文字对比度 ≥ 4.5:1
- [ ] 玻璃 / 透明元素在浅色模式可见
- [ ] 边框在两种模式均可见
- [ ] 两种模式均测试过

### 布局
- [ ] 浮动元素有边距
- [ ] 无内容被固定导航遮挡
- [ ] 375 / 768 / 1024 / 1440px 均测试
- [ ] 无水平滚动条

### 无障碍
- [ ] 所有图片有 alt 文字
- [ ] 表单 input 有 label
- [ ] 颜色不是唯一信息载体
- [ ] `prefers-reduced-motion` 已尊重

---

## 图表类型速查

| 数据关系 | 推荐图表 |
|---------|---------|
| 趋势 / 时间序列 | 折线图（Line Chart） |
| 比较 / 排名 | 柱状图（Bar Chart） |
| 占比 / 构成 | 环形图（Donut）/ 饼图（少于 5 项时） |
| 相关性 | 散点图（Scatter Plot） |
| 进度 / KPI | 进度环（Progress Ring）/ 仪表盘（Gauge） |
| 地理分布 | 地图（Choropleth） |
| 层级结构 | 树状图（Treemap）/ 旭日图（Sunburst） |
| 多维比较 | 雷达图（Radar Chart） |

推荐库：Recharts（React）/ Chart.js / Nivo / Victory Native（RN）

---

## 完成后操作

**完成后必须**：
更新 `.claude/memory/CONTEXT.md`：
- 设计系统路径
- 已完成页面列表
