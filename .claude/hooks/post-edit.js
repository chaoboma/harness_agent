#!/usr/bin/env node
'use strict';

// PostToolUse hook（Edit|MultiEdit|Write|NotebookEdit）
// PostToolUse 的 stdout 不会进入上下文（只进 debug log），所以这里不写 stdout。
// 职责（v5.0 起精简）：
//   1. 当变更命中关键文件（Spec / 架构 / 源码 / 模板控制面）时，打一个
//      wiki-needed 标志，供 session-end.js 提醒用户同步文档
//   2. 记录本次关键编辑的时间戳，供 session-end.js 做 CONTEXT.md 变更校验
// 注：v4.0 的 lint/类型检查建议已移除——交由 superpowers:verification-before-completion 覆盖。

const fs = require('fs');
const path = require('path');

let data = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  data += chunk;
});

process.stdin.on('end', () => {
  try {
    const input = JSON.parse(data || '{}');
    const filePath = String(input?.tool_input?.file_path || '');

    if (!filePath) {
      process.exit(0);
    }

    const filename = path.basename(filePath);
    const normalizedPath = filePath.replace(/\\/g, '/');
    const normalizedDir = path.dirname(normalizedPath);

    // wiki-needed 触发：Spec / 架构 / 生产代码 / 模板控制面
    // 用 (^|/) 前缀，绝对路径与相对项目根路径都能命中
    const needsWiki =
      filename === 'Product-Spec.md' ||
      filename === 'CLAUDE.md' ||
      /(^|\/)docs(\/|$)/.test(normalizedDir) ||
      /(^|\/)(src|app|cmd|internal|pkg|lib)(\/|$)/.test(normalizedDir) ||
      /(^|\/)\.claude\/(commands|agents|skills|rules|hooks)(\/|$)/.test(normalizedDir) ||
      /(^|\/)\.claude\/settings\.json$/.test(normalizedPath);

    const tmpDir = path.join(__dirname, '..', 'tmp');
    fs.mkdirSync(tmpDir, { recursive: true });

    if (needsWiki) {
      fs.writeFileSync(path.join(tmpDir, 'wiki-needed'), '1');
      fs.writeFileSync(path.join(tmpDir, 'last-edit-at'), String(Date.now()));
    }
  } catch {
    // 静默容错：任何解析或 IO 失败都不应阻断主流程
  }

  process.exit(0);
});
