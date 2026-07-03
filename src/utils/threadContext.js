/** 多轮对话上下文构建 */

/**
 * 构建线程化的对话历史，供 LLM 参考
 * @param {object} post - 帖子对象
 * @param {string} parentReplyId - 用户要回复的目标 AI 回复ID
 * @param {number} maxTurns - 最大回溯轮数
 * @returns {{ messages: [{role, content}], depth: number }}
 */
export function buildThreadContext(post, parentReplyId, maxTurns = 3) {
  const messages = [];

  // 1. 原始帖子
  messages.push({ role: 'user', content: post.content });

  // 2. 找到目标 AI 回复
  const targetReply = post.replies.find((r) => r.id === parentReplyId);
  if (!targetReply) return { messages, depth: 0 };

  messages.push({ role: 'assistant', content: targetReply.text });

  // 3. 如果有 threadReplies，加入上下文
  const threads = targetReply.threadReplies || [];
  const recentThreads = threads.slice(-maxTurns);

  for (const thread of recentThreads) {
    if (thread.userText) {
      messages.push({ role: 'user', content: thread.userText });
    }
    if (thread.aiResponse?.text) {
      messages.push({ role: 'assistant', content: thread.aiResponse.text });
    }
  }

  return {
    messages,
    depth: recentThreads.length,
  };
}

/**
 * 格式化对话上下文为纯文本（给 LLM prompt 用）
 */
export function formatThreadForPrompt(messages) {
  return messages.map((m) => {
    const prefix = m.role === 'user' ? '用户' : '你（AI粉丝）';
    return `${prefix}：${m.content}`;
  }).join('\n');
}
