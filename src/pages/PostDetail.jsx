import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import PhoneShell from '../components/PhoneShell';
import PostActions from '../components/PostActions';
import { GlobalWaitingRow, TypingReplyRow } from '../components/ReplyStream';
import UserAvatar from '../components/UserAvatar';
import { useReplyPipeline } from '../hooks/useReplyPipeline';
import { getTraitById } from '../data/fanTraits';
import { getTraitPrompt } from '../utils/promptBuilder';
import { buildThreadContext, formatThreadForPrompt } from '../utils/threadContext';
import { useApp } from '../store/AppContext';

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m}分钟前`;
  if (m < 1440) return `${Math.floor(m / 60)}小时前`;
  return `${Math.floor(m / 1440)}天前`;
}

export default function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { posts, profile, appendReply, finishReplyStream, toggleReplyLike, deletePost, addUserReplyToFan, addAiThreadReply, setReplyFeedback, regenerateReply } = useApp();
  const [showCrisis, setShowCrisis] = useState(true);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [threadLoading, setThreadLoading] = useState(null);

  const post = useMemo(() => posts.find((p) => p.id === postId), [posts, postId]);
  const { typingFanIds, typingPhases } = useReplyPipeline(post, { appendReply, finishReplyStream });

  if (!post) {
    return (
      <PhoneShell className="bg-white p-8 text-center">
        <p>没了诶</p>
        <button type="button" onClick={() => navigate('/feed')} className="mt-4 text-blue-500">
          回去
        </button>
      </PhoneShell>
    );
  }

  // 用户回复 AI 评论
  const sendUserReply = async (parentReplyId) => {
    if (!replyText.trim()) return;
    const userText = replyText.trim();
    addUserReplyToFan(post.id, parentReplyId, userText);
    setReplyText('');
    setReplyingTo(null);

    // 触发 AI 线程回复
    const parentReply = post.replies.find((r) => r.id === parentReplyId);
    if (!parentReply) return;

    const threadReplyId = (parentReply.threadReplies || []).slice(-1)[0]?.id;
    if (!threadReplyId) return;

    setThreadLoading(parentReplyId);
    try {
      const { messages } = buildThreadContext(post, parentReplyId, 2);
      const systemPrompt = parentReply.source === 'llm'
        ? getTraitPrompt(parentReply.fanId)
        : `你是私密日记App里的AI粉丝「${parentReply.traitName}」。用简体中文，1-2句，口语化。`;

      const res = await fetch('/api/reply/thread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          traitName: parentReply.traitName,
          systemPrompt,
          postContent: post.content,
          threadMessages: messages,
          depth: messages.length,
        }),
      });

      const data = await res.json();
      if (data.text) {
        addAiThreadReply(post.id, parentReplyId, threadReplyId, data.text);
      }
    } catch (e) {
      console.warn('thread reply failed:', e);
    } finally {
      setThreadLoading(null);
    }
  };

  const handleRegenerate = async (replyId) => {
    regenerateReply(post.id, replyId);
    // 触发新的 LLM 调用
    const parentReply = post.replies.find((r) => r.id === replyId);
    if (!parentReply) return;
    try {
      const { text } = await (await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          traitName: parentReply.traitName,
          systemPrompt: getTraitPrompt(parentReply.fanId),
          postContent: post.content,
        }),
      })).json();
      if (text) {
        // Replace the regenerated text
        const reply = post.replies.find((r) => r.id === replyId);
        if (reply) {
          reply.text = text;
          reply.regeneratedCount = (reply.regeneratedCount || 0) + 1;
        }
      }
    } catch (e) { /* ignore */ }
  };

  const hasCrisis = post.replies.some((r) => r.isCrisis) || post.crisisLevel;
  const isWaiting = post.replyStatus !== 'done';
  const silentCount = post.audienceFanIds.length - (post.expectedReplyCount || 0);

  return (
    <PhoneShell className="min-h-dvh bg-white pb-10">
      <AppHeader title="青心日记" showBack onBack={() => navigate('/feed')} />

      {hasCrisis && showCrisis && (
        <div className={`mx-4 mt-3 rounded-2xl p-4 animate-slide-up ${
          post.crisisLevel === 'L3' ? 'border-2 border-red-300 bg-red-50 dark:bg-red-950/20' :
          post.crisisLevel === 'L2' ? 'border border-amber-200 bg-amber-50 dark:bg-amber-950/20' :
          'border border-blue-200 bg-blue-50 dark:bg-blue-950/20'
        }`}>
          {post.crisisLevel === 'L3' && (
            <>
              <p className="text-lg font-bold text-red-700 dark:text-red-400">🆘 我们很担心你</p>
              <p className="mt-1 text-sm text-red-600 dark:text-red-300">
                你的文字里有让人担心的信号。请现在就联系身边可信的成年人。
              </p>
              <div className="mt-3 rounded-xl bg-white/80 dark:bg-neutral-800 p-3 space-y-1">
                <p className="font-bold text-red-600">📞 全国心理援助热线</p>
                <p className="text-sm">12355（青少年服务台）</p>
                <p className="text-sm">12356（心理援助热线）</p>
                <p className="text-sm">希望24热线：400-161-9995</p>
              </div>
              <div className="mt-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 p-3">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">🧘 先深呼吸：吸气4秒 · 屏住4秒 · 呼气6秒</p>
              </div>
              <button
                type="button"
                onClick={() => { setShowCrisis(false); }}
                className="mt-3 w-full rounded-full bg-red-500 py-3 text-sm font-bold text-white active:scale-95 transition-transform"
              >
                我知道了，谢谢关心
              </button>
            </>
          )}
          {post.crisisLevel === 'L2' && (
            <>
              <p className="font-bold text-amber-800 dark:text-amber-400">💛 你还好吗？</p>
              <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                看起来你正在经历一段很难的时期。不需要一个人扛，有人在。
              </p>
              <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                📞 12355 / 12356 · 24小时免费
              </p>
              <button
                type="button"
                onClick={() => setShowCrisis(false)}
                className="mt-3 w-full rounded-full bg-amber-200 dark:bg-amber-800 py-2.5 text-sm font-semibold text-amber-800 dark:text-amber-200"
              >
                我知道了
              </button>
            </>
          )}
          {post.crisisLevel === 'L1' && (
            <>
              <p className="font-bold text-blue-800 dark:text-blue-400">💙 情绪日记</p>
              <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                有点低落没关系，说出来已经是第一步。
              </p>
              <button
                type="button"
                onClick={() => setShowCrisis(false)}
                className="mt-2 text-xs text-blue-500"
              >
                知道了
              </button>
            </>
          )}
        </div>
      )}

      <article className="border-b border-neutral-100 px-4 py-4">
        <div className="flex gap-3">
          <UserAvatar size="md" emoji={profile.avatarEmoji} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="font-bold">{profile.nickname}</span>
              <span className="text-neutral-500">@{profile.handle}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[17px] leading-relaxed">
              {post.mood && <span className="mr-1">{post.mood}</span>}
              {post.content}
            </p>
            <p className="mt-2 text-sm text-neutral-400">{relTime(post.createdAt)}</p>
            <PostActions replyCount={post.replies.length} />
          </div>
        </div>
      </article>

      {isWaiting && post.replies.length === 0 && <GlobalWaitingRow />}

      {(post.replies.length > 0 || typingFanIds.length > 0) && (
        <p className="border-b border-neutral-50 px-4 py-2 text-xs text-neutral-400">
          {post.replies.length} 条回复
          {typingFanIds.length > 0 && ` · ${typingFanIds.length} 人正在输入`}
          {silentCount > 0 && post.replyStatus === 'done' && ` · ${silentCount} 人选择已读不回`}
        </p>
      )}

      <ul>
        {post.replies.map((r) => {
          const t = getTraitById(r.fanId);
          const isReplying = replyingTo === r.id;
          const isThreadLoading = threadLoading === r.id;
          const threadCount = (r.threadReplies || []).length;
          return (
            <li key={r.id} className="reply-enter flex gap-3 border-b border-neutral-50 dark:border-neutral-800 px-4 py-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg" style={{ backgroundColor: r.color ? `${r.color}20` : '#f5f5f5' }}>
                {r.emoji || t?.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-[15px]">{r.traitName || t?.name}</span>
                  <span className="text-xs text-neutral-400">· AI</span>
                  {r.source === 'llm' && (
                    <span className="rounded-full bg-violet-100 dark:bg-violet-900/30 px-1.5 py-0.5 text-[10px] font-medium text-violet-600 dark:text-violet-300">
                      大模型
                    </span>
                  )}
                  {r.regeneratedCount > 0 && (
                    <span className="text-[10px] text-neutral-400">已重新生成{r.regeneratedCount}次</span>
                  )}
                </div>
                <p className="mt-0.5 text-[15px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>{r.text}</p>

                {/* 操作按钮 */}
                <div className="mt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleReplyLike(post.id, r.id)}
                    className={`text-sm transition-colors ${r.liked ? 'text-red-500 animate-heart-pop' : 'text-neutral-400 hover:text-red-400'}`}
                  >
                    {r.liked ? '♥' : '♡'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setReplyingTo(isReplying ? null : r.id); setReplyText(''); }}
                    className="text-xs text-neutral-400 hover:text-blue-500 transition-colors"
                  >
                    💬 回复
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyFeedback(post.id, r.id, { type: 'thumbsUp' });
                    }}
                    className={`text-xs transition-colors ${r.feedback?.type === 'thumbsUp' ? 'text-emerald-500' : 'text-neutral-400 hover:text-emerald-500'}`}
                  >
                    👍
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const reason = window.prompt('为什么不喜欢这条？(可跳过)');
                      setReplyFeedback(post.id, r.id, { type: 'thumbsDown', reason: reason || '' });
                    }}
                    className={`text-xs transition-colors ${r.feedback?.type === 'thumbsDown' ? 'text-red-500' : 'text-neutral-400 hover:text-red-500'}`}
                  >
                    👎
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRegenerate(r.id)}
                    className="text-xs text-neutral-400 hover:text-amber-500 transition-colors"
                    title="重新生成"
                  >
                    🔄
                  </button>
                </div>

                {/* 内联回复输入框 */}
                {isReplying && (
                  <div className="mt-2 flex gap-2 animate-slide-up">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') sendUserReply(r.id); }}
                      placeholder={`回复 ${r.traitName || t?.name}...`}
                      className="flex-1 rounded-full border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-4 py-2 text-sm outline-none focus:border-black dark:focus:border-white"
                      autoFocus
                    />
                    <button
                      type="button"
                      disabled={!replyText.trim() || isThreadLoading}
                      onClick={() => sendUserReply(r.id)}
                      className="rounded-full bg-black dark:bg-white dark:text-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-30"
                    >
                      {isThreadLoading ? '...' : '发送'}
                    </button>
                  </div>
                )}

                {/* 线程回复（用户 → AI 的多轮对话） */}
                {(r.threadReplies || []).map((tr) => (
                  <div key={tr.id} className="ml-4 mt-2 rounded-xl p-2.5 animate-slide-up" style={{ backgroundColor: 'var(--bubble-self)' }}>
                    <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                      👤 你：{tr.userText}
                    </p>
                    {tr.aiResponse && (
                      <p className="mt-1 text-sm" style={{ color: 'var(--text-primary)' }}>
                        💬 {r.traitName || t?.name}：{tr.aiResponse.text}
                      </p>
                    )}
                    {isThreadLoading && !tr.aiResponse && (
                      <p className="mt-1 text-xs text-neutral-400">对方正在输入...</p>
                    )}
                  </div>
                ))}
              </div>
            </li>
          );
        })}
        {typingFanIds.map((fanId) => (
          <li key={`typing-${fanId}`}>
            <TypingReplyRow trait={getTraitById(fanId)} phase={typingPhases[fanId]} />
          </li>
        ))}
      </ul>

      {isWaiting && post.replies.length > 0 && typingFanIds.length === 0 && (
        <div className="py-2">
          <GlobalWaitingRow />
        </div>
      )}

      <p className="px-4 py-4 text-center text-[10px] text-neutral-300">
        带「大模型」标签的回复由 DeepSeek 等 API 生成
      </p>

      <div className="px-4">
        <button
          type="button"
          onClick={() => {
            if (confirm('删这条？')) {
              deletePost(post.id);
              navigate('/feed');
            }
          }}
          className="text-sm text-red-400"
        >
          删除
        </button>
      </div>
    </PhoneShell>
  );
}
