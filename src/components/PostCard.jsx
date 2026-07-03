import { Link } from 'react-router-dom';
import PostActions from './PostActions';
import UserAvatar from './UserAvatar';
import { getTraitById } from '../data/fanTraits';
import { getProfileById } from '../data/fanProfiles';

function relTime(iso) {
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m}分钟`;
  if (m < 1440) return `${Math.floor(m / 60)}小时`;
  return `${Math.floor(m / 1440)}天`;
}

export default function PostCard({ post, profile }) {
  const waiting = post.replyStatus && post.replyStatus !== 'done';
  const preview = post.replies[0];
  const previewProfile = preview ? (getTraitById(preview.fanId) || getProfileById(preview.fanId)) : null;

  return (
    <Link
      to={`/post/${post.id}`}
      className="block rounded-2xl border p-4 transition-all active:scale-[0.99] hover:shadow-sm animate-slide-up"
      style={{ borderColor: 'var(--glass-border)', background: 'var(--glass-bg)' }}
    >
      <div className="flex gap-3">
        <UserAvatar size="md" emoji={profile?.avatarEmoji || '🌊'} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5 text-[15px]">
            <span className="font-bold">{profile?.nickname || '我'}</span>
            <span className="text-neutral-400">@{profile?.handle || 'me'}</span>
            <span className="text-neutral-300">· {relTime(post.createdAt)}</span>
          </div>
          <p className="mt-1.5 whitespace-pre-wrap text-[15px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
            {post.mood && <span className="mr-1">{post.mood}</span>}
            {post.content}
          </p>
          <PostActions replyCount={post.replies.length} />

          {/* 等待中 */}
          {waiting && post.replies.length === 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-xs">
              <span className="inline-flex gap-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 animate-bounce-gentle" style={{ animationDelay: '0s' }} />
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 animate-bounce-gentle" style={{ animationDelay: '0.15s' }} />
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-300 animate-bounce-gentle" style={{ animationDelay: '0.3s' }} />
              </span>
              <span className="text-neutral-400">粉丝陆续赶来中…</span>
            </div>
          )}

          {/* 首条回复预览 */}
          {preview && (
            <div
              className="mt-2 rounded-xl p-2.5 text-[13px]"
              style={{
                backgroundColor: 'var(--bubble-self)',
                borderLeft: previewProfile?.color ? `3px solid ${previewProfile.color}` : undefined,
              }}
            >
              <span className="font-semibold" style={{ color: previewProfile?.color || 'var(--text-primary)' }}>
                {preview.traitName || previewProfile?.name}
              </span>
              <span className="mx-1 text-neutral-300">·</span>
              <span className="text-neutral-500">
                {preview.text.slice(0, 48)}
                {preview.text.length > 48 ? '…' : ''}
              </span>
              {preview.source === 'llm' && (
                <span className="ml-1.5 inline-block rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-medium text-violet-500 dark:bg-violet-900/30 dark:text-violet-300">
                  大模型
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
