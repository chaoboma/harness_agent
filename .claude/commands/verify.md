# /verify：交付前质量验证

交付前的代码质量门控检查。

**执行**：调用 **`superpowers:verification-before-completion`** skill。

核心铁律:无新鲜验证证据,不得声称完成。对照本次变更逐项跑真实命令(编译 / 类型检查 / Lint / 测试),读完整输出,确认 exit code,再下结论。

**门禁**：验证失败 → 进入 `/fix` 修复,不得继续 `/ship`。

**完成后**：更新 `.claude/memory/CONTEXT.md` 的"验证结果"。
