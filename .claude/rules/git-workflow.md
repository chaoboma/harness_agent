# Git 工作流规则

## 目标

保持本地与远端仓库内容一致，拉取后即可直接使用。

## 分支策略（按任务轻重）

v5.0 起不再强制单分支，按任务轻重选择：

| 任务类型 | 策略 |
|---------|------|
| **轻型**：文案、小修、配置、少量文档 | 直接在 `main` 上开发 |
| **重型**：新功能、架构调整、重构、复杂 bug、并行派 Agent | 走 git worktree 隔离分支，完成后用 `superpowers:finishing-a-development-branch` 收尾 |

### 轻型任务

- 开始前同步远端：`git pull origin main`
- 完成后提交并推送：`git add -A && git commit -m "<type>: <description>" && git push origin main`

### 重型任务（worktree）

- 用 `superpowers:using-git-worktrees` skill 创建隔离 worktree。
- **Windows / OneDrive 约束**：worktree 一律放在项目内 `.worktrees/` 目录下（已在 `.gitignore` 排除），避免 OneDrive 深层嵌套与长路径问题。
- 完成后用 `superpowers:finishing-a-development-branch` skill 收尾（验证测试 → 合并 / PR / 保留 / 丢弃）。
- 合并前检查 `.claude/memory/CONTEXT.md` 与主分支是否冲突；冲突时以主分支为状态基线，把 worktree 的新进展摘要合入。

## 提交规范（Conventional Commits）

```text
<type>(<scope>): <description>
```

| Type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `docs` | 文档更新 |
| `refactor` | 重构（不改变功能） |
| `test` | 测试相关 |
| `chore` | 配置/依赖/杂项 |
| `style` | 仅格式调整 |

## 禁止提交

- `console.log` / `print()` 调试语句
- 未标注时间或原因的 `TODO` / `FIXME`
- 硬编码密钥、密码、Token
- `.env` / `.env.local` 等真实环境变量文件
- 构建产物（如 `dist/`、`build/`、`__pycache__/`）
- 本机本地配置：`.claude/settings.local.json`

## .gitignore 最低要求

```gitignore
# 环境变量
.env
.env.*
!.env.example

# 本机本地 Claude 配置
.claude/settings.local.json

# 依赖和构建产物
node_modules/
__pycache__/
dist/
build/
```

## PR 工作流（使用分支策略时）

1. 分析完整提交历史（不仅是最新提交）
2. 使用 `git diff [base-branch]...HEAD` 查看所有更改
3. 起草全面的 PR 摘要
4. 包含带有 TODO 的测试计划
5. 如果是新分支，使用 `-u` 标志推送

## 发现敏感信息已提交时

1. 立即吊销相关密钥/Token。
2. 从 Git 历史中清理敏感文件。
3. 通知协作者重新拉取并更新本地凭证。