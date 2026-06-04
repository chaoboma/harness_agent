# /fix：修复构建错误 / 调试

分析并修复构建错误、运行时错误或测试失败。

**执行**：调用 **`superpowers:systematic-debugging`** skill —— 4 阶段系统化调试,先定位根因再改代码,禁止盲目试错。

> 复杂 / 难复现 bug 可改用 `/gstack-investigate`(若 gstack 可用)。

**完成后**：更新 `.claude/memory/CONTEXT.md`:错误类型 / 根因 / 修复状态。

**下一步**：→ `/test` 或 `/verify` 验证修复。
