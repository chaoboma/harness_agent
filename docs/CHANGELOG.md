# 变更日志

> 统一记录 **Spec 需求变更**（由 `/iterate` 写入）与**代码版本发布**（由 `/ship` / `/wiki` 写入）。
> 格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/) + 语义化版本。

---

## [Unreleased]

> 当前开发中的变更，发布时将此块内容迁移到具体版本号区块。

_此区块为空，新项目的变更将在此记录。_

---

## Spec 变更记录

> 此节记录 Product Spec 的迭代历史，由 `/iterate` 自动追加。

### [Spec v1.0] - YYYY-MM-DD

#### 初始版本
- 完成初始需求文档定稿（`Product-Spec.md`）

---

<!--

=== 版本发布记录写法示例 ===

## [v1.2.0] - YYYY-MM-DD

### ⚠️ Breaking Changes
- `POST /api/v1/users` 响应结构变更：`user_id` 字段重命名为 `id`
  - **影响范围**：所有调用此接口的客户端
  - **迁移方式**：将字段读取从 `response.user_id` 改为 `response.id`

### ✨ 新增
- feat(auth): 新增 OAuth2 第三方登录（Google / GitHub）
- feat(dashboard): 新增实时数据刷新，支持 30s / 60s / 120s 间隔配置
- feat(export): 支持将报表导出为 CSV / Excel 格式

### 🔧 修改 / 重构
- refactor(user): 拆分 UserService 为 UserProfileService + UserAuthService，职责更清晰
- perf(search): 引入全文索引，搜索响应时间从 ~800ms 降至 ~100ms
- ui(mobile): 优化移动端导航栏，修复小屏幕下菜单遮挡问题

### 🐛 修复
- fix(upload): 修复文件大小 > 100MB 时上传静默失败的问题（#38）
- fix(pagination): 修复最后一页条目数为 0 时仍显示"加载更多"的问题

### 🔒 安全
- 升级 `jwt` 依赖至 9.0.2，修复 CVE-2024-XXXXX（任意用户伪造漏洞）
- 为所有管理员接口增加二次鉴权校验

### 📦 依赖更新
- fastapi: 0.103.0 → 0.115.0
- pydantic: 1.10.x → 2.x（含 Breaking Changes，已完成迁移）

### 📝 文档
- 补充 API 文档中缺失的错误码说明
- 更新 README 的快速开始章节

---

## Spec 变更记录（迭代示例）

### [Spec v1.3] - YYYY-MM-DD
**变更类型**：中度（新增子功能）

#### 新增
- 新增「批量操作」功能区（列表页顶部工具栏），支持批量删除、批量导出
- 新增「操作确认弹窗」，所有破坏性操作（删除/清空）均需二次确认

#### 修改
- 「导出」按钮从页面底部迁移至顶部工具栏，与批量操作合并
- 列表默认排序从「创建时间倒序」改为「最近修改倒序」

### [Spec v1.2] - YYYY-MM-DD
**变更类型**：轻度（文字 / 样式调整）

#### 修改
- 首页 Hero 区标题文案调整：「开始使用」→「立即体验」
- 主按钮颜色从 `#3B82F6` 调整为品牌色 `#6366F1`

-->
