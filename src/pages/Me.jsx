import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import BottomNav from '../components/BottomNav';
import { getLlmStatus } from '../services/llmConfig';
import { useApp } from '../store/AppContext';

export default function Me() {
  const navigate = useNavigate();
  const { posts, myFanIds, darkMode, toggleDarkMode, crisisLog, resetDemo } = useApp();
  const [llmOk, setLlmOk] = useState(null);

  useEffect(() => {
    getLlmStatus().then((s) => setLlmOk(s.configured));
  }, []);

  return (
    <PhoneShell className="min-h-dvh bg-surface pb-20 dark:bg-surface-dark">
      <header className="sticky top-0 z-30 border-b backdrop-blur-xl" style={{ background: 'var(--nav-bg)', borderColor: 'var(--glass-border)' }}>
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-lg font-bold">设置</h1>
          <button
            type="button"
            onClick={() => navigate('/feed')}
            className="rounded-full bg-neutral-100 dark:bg-neutral-800 px-3 py-1 text-xs font-medium"
          >
            完成
          </button>
        </div>
      </header>

      {/* 大模型连接 */}
      <button
        type="button"
        onClick={() => navigate('/settings/llm')}
        className="mx-4 mt-4 flex w-[calc(100%-32px)] items-center justify-between rounded-2xl border p-4 text-left glass-card"
      >
        <div>
          <p className="font-semibold">🤖 大模型连接</p>
          <p className="mt-0.5 text-xs text-neutral-400">
            {llmOk === null ? '检测中…' : llmOk ? '已连接 · AI 回复中' : '未连接 · 本地模拟'}
          </p>
        </div>
        <span className={`h-2.5 w-2.5 rounded-full ${llmOk ? 'bg-emerald-500' : 'bg-amber-400'}`} />
      </button>

      {/* 暗色模式 */}
      <div className="mx-4 mt-3 flex items-center justify-between rounded-2xl border p-4 glass-card">
        <div>
          <p className="font-semibold">🌙 暗色模式</p>
          <p className="mt-0.5 text-xs text-neutral-400">护眼 + 省电</p>
        </div>
        <button
          type="button"
          onClick={toggleDarkMode}
          className={`h-8 w-14 rounded-full transition-colors ${darkMode ? 'bg-black' : 'bg-neutral-200'}`}
        >
          <span className={`block h-6 w-6 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
      </div>

      {/* 统计 */}
      <div className="mx-4 mt-3 divide-y rounded-2xl border glass-card" style={{ borderColor: 'var(--glass-border)' }}>
        <div className="flex justify-between px-4 py-3.5 text-[15px]">
          <span className="text-neutral-500">碎碎念</span>
          <span className="font-semibold">{posts.length}</span>
        </div>
        <div className="flex justify-between px-4 py-3.5 text-[15px]">
          <span className="text-neutral-500">AI 粉丝</span>
          <span className="font-semibold">{myFanIds.length}</span>
        </div>
        {crisisLog.length > 0 && (
          <div className="flex justify-between px-4 py-3.5 text-[15px]">
            <span className="text-neutral-500">危机预警记录</span>
            <span className="font-semibold text-amber-500">{crisisLog.length} 条</span>
          </div>
        )}
        <button
          type="button"
          onClick={() => navigate('/fans')}
          className="flex w-full justify-between px-4 py-3.5 text-left text-[15px] hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
        >
          <span>管理粉丝</span>
          <span className="text-neutral-400">›</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/profile/edit')}
          className="flex w-full justify-between px-4 py-3.5 text-left text-[15px] hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors rounded-b-2xl"
        >
          <span>编辑资料</span>
          <span className="text-neutral-400">›</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          if (confirm('清空所有本地数据？')) {
            resetDemo();
            navigate('/');
          }
        }}
        className="mx-4 mt-8 text-sm text-red-400"
      >
        重置演示数据
      </button>

      <p className="mt-6 pb-8 text-center text-[11px] text-neutral-300">
        青心日记 v0.2 · AI 生成内容仅供参考
      </p>

      <BottomNav />
    </PhoneShell>
  );
}
