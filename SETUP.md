# SETUP — 模板使用前提

本模板（project_template v5.0）依赖以下环境。**使用前请按层级确认。**

## 🔴 必需

### superpowers 插件
核心命令（`/prd /plan /dev /verify /fix /ship`）的执行内核。

安装：在 Claude Code 内
```
/plugin marketplace add claude-plugins-official
/plugin install superpowers
```
验证：`ls ~/.claude/plugins/cache/claude-plugins-official/superpowers/` 应列出版本目录（5.1.0+）。

## 🟡 推荐（缺失时模板优雅降级，不报错）

### gstack skills
`/review`（gstack-review / gstack-cso）、`/test`（gstack-qa）的深度增强。
安装在 `~/.claude/skills/gstack*`。缺失时 `/review` 降级为 `superpowers:requesting-code-review`。

### ECC-origin 独立 skills
`e2e-testing` / `security-review` / `python-patterns` / `golang-patterns` 等，安装在 `~/.claude/skills/`。
为 `/test` `/review` 提供语言专项知识。缺失时降级。

## 🟢 可选

### codex CLI
`/review` 内的可选交叉验证。缺失则跳过该步。
官方安装器：https://github.com/openai/codex （Windows 安装到 `%LOCALAPPDATA%\OpenAI\Codex\bin\codex.exe`）

## ⛔ 必须停用

### ECC 插件（everything-claude-code）
本模板**不依赖** ECC 插件。ECC 插件挂载 30+ 个全局阻断式 hooks（拦截 Bash / Edit / Write），会频繁打断工作流。
**请在 Claude Code 内停用**：`/plugin` → 找到 `everything-claude-code` → disable。
注：ECC 的有用能力（语言 skill、agent）已通过"独立 skill"和"复制进项目的 agent"保留，停用插件不影响模板功能。

## ✅ 随模板分发（零外部依赖）

`.claude/` 下的 commands / hooks / agents / rules / skills / memory —— 全部随模板,开箱即用。
