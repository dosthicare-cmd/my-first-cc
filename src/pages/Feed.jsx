import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import BottomNav from '../components/BottomNav';
import PostCard from '../components/PostCard';
import UserAvatar from '../components/UserAvatar';
import { useApp } from '../store/AppContext';

export default function Feed() {
  const navigate = useNavigate();
  const { posts, profile } = useApp();

  return (
    <PhoneShell className="min-h-dvh bg-surface pb-20 dark:bg-surface-dark">
      {/* 顶部：简洁标题 */}
      <header className="sticky top-0 z-30 border-b backdrop-blur-xl" style={{ background: 'var(--nav-bg)', borderColor: 'var(--glass-border)' }}>
        <div className="px-4 py-3 text-center">
          <h1 className="text-lg font-bold tracking-tight">青心日记</h1>
        </div>
      </header>

      {/* 个人主页卡 — Glass */}
      <section className="px-4 py-4">
        <div className="glass-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">{profile.nickname}</h2>
              <p className="text-sm text-neutral-500">@{profile.handle}</p>
              <p className="mt-2 text-[15px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>{profile.bio}</p>
            </div>
            <UserAvatar size="lg" emoji={profile.avatarEmoji} />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => navigate('/fans')}
              className="flex-1 rounded-full border border-neutral-200 dark:border-neutral-700 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              我的粉丝
            </button>
            <button
              type="button"
              onClick={() => navigate('/profile/edit')}
              className="flex-1 rounded-full border border-neutral-200 dark:border-neutral-700 py-2 text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              编辑资料
            </button>
          </div>
        </div>
      </section>

      {/* 发帖入口 */}
      <button
        type="button"
        onClick={() => navigate('/compose')}
        className="mx-4 flex w-[calc(100%-32px)] items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all hover:shadow-sm active:scale-[0.99]"
        style={{ borderColor: 'var(--glass-border)', background: 'var(--glass-bg)' }}
      >
        <UserAvatar size="md" emoji={profile.avatarEmoji} />
        <span className="text-[16px] text-neutral-400">脑子里在想啥？</span>
      </button>

      {posts.length === 0 ? (
        <div className="px-6 py-20 text-center">
          <p className="text-5xl">✨</p>
          <p className="mt-4 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>还没有碎碎念</p>
          <p className="mt-1 text-sm text-neutral-400">发第一条，让 AI 粉丝来陪聊</p>
          <button
            type="button"
            onClick={() => navigate('/compose')}
            className="mt-6 rounded-full px-8 py-3 text-sm font-bold text-white shadow-lg transition-transform active:scale-95"
            style={{ background: 'var(--accent-gradient)' }}
          >
            开写
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-1 px-3 pb-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} profile={profile} />
          ))}
        </div>
      )}

      <BottomNav />
    </PhoneShell>
  );
}
