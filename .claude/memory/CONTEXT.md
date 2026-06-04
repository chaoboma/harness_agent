# 项目上下文记忆

> 本文件是**项目状态事实源**：只存"我是谁、做到哪、下一步"的索引与摘要，不承载完整事实。
> 完整事实见：产品→`Product-Spec.md`、决策→`docs/DECISION_LOG.md`、设计推演→`docs/superpowers/specs/`、实施计划→`docs/superpowers/plans/`。

## 项目信息
- 项目名称：AI 客服助手
- 产品定位：电话客服辅助系统，通过 AI 实时推荐答案，帮助人工客服快速响应客户咨询
- 技术栈：Web 前端插件 + Node.js 后端
- 当前版本：v0.1（PRD 阶段）
- 创建时间：2026-06-04

## 当前进度
- 当前阶段：需求完成（PRD 已产出）
- 完成功能：-
- 上次操作：产出 Product-Spec.md 及设计推演稿
- 上次时间：2026-06-04T15:30
- 当前 spec 文档：Product-Spec.md（及 docs/superpowers/specs/2026-06-04-ai-customer-service-design.md）
- 当前 plan 文档：-
- 下一步命令：`/design`

## 架构决策摘要
- 技术选型：Web 前端插件 + Node.js 后端；语音识别（云服务）、AI 模型（Qwen/ChatGPT 或本地）
- 数据模型：知识库文档（PDF/Word/Markdown）、答案索引、对话日志
- API 端点：待 `/design` 阶段明确

## 审查 & 测试状态
- 最近审查结果：-
- 测试覆盖率：-
- 安全扫描结果：-
- QA 健康评分：-（Web 项目，gstack-qa 输出）

## 用户偏好
- 语言：中文
- 命名规范：待检测
- 技术栈偏好：Web 技术栈（Vue/React/原生 JS）
- 特殊约束：需嵌入现有客服系统，不改变客服工作流程

## 待办事项
- [x] 运行 `/prd` 开始需求收集
- [ ] 运行 `/design` 进行架构设计

## 经验教训
（暂无）
