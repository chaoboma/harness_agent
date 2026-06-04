#!/usr/bin/env node
'use strict';

// UserPromptSubmit hook
// 重要：UserPromptSubmit 的 stdout 会被 Claude Code 作为 additionalContext
// 注入到对话里。这里只输出 stderr 提醒，stdout 保持为空，避免上下文污染。

let data = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  data += chunk;
});

process.stdin.on('end', () => {
  try {
    const input = JSON.parse(data || '{}');
    const prompt = String(input.prompt || '');

    // 斜杠命令和空提示直接放行
    if (!prompt.trim() || prompt.startsWith('/')) {
      process.exit(0);
    }

    const keywords = [
      '加一个',
      '添加',
      '新增',
      '还需要',
      '改一下',
      '修改',
      '调整',
      '删除',
      '去掉',
    ];

    if (keywords.some(keyword => prompt.includes(keyword))) {
      process.stderr.write('[AutoDetect] 检测到需求变更意图，建议使用 /iterate 进入迭代模式。\n');
    }
  } catch {
    // 静默容错：解析失败不应阻断用户
  }

  process.exit(0);
});
