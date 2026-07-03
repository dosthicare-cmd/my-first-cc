import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';

const TABS = [
  { path: '/feed', icon: '🏠', label: '首页' },
  { path: '/fans', icon: '💫', label: '粉丝' },
  { path: '/compose', icon: '＋', label: '发布', isCta: true },
  { path: '/me', icon: '👤', label: '我' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode } = useApp();

  const isActive = (path) => {
    if (!path) return false;
    if (path === '/feed') return location.pathname === '/feed' || location.pathname.startsWith('/post/');
    return location.pathname === path || location.pathname.startsWith(path);
  };

  return (
    <nav
      className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl"
      style={{
        background: 'var(--nav-bg)',
        borderColor: 'var(--glass-border)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-phone items-center justify-around px-2">
        {TABS.map((tab) => {
          if (tab.isCta) {
            return (
              <button
                key="compose"
                type="button"
                onClick={() => navigate('/compose')}
                className="-mt-3 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95"
                style={{ background: 'var(--accent-gradient)' }}
              >
                <span className="text-2xl font-light leading-none">{tab.icon}</span>
              </button>
            );
          }

          const active = tab.path && isActive(tab.path);
          return (
            <button
              key={tab.path || tab.label}
              type="button"
              onClick={() => tab.path && navigate(tab.path)}
              className="flex flex-col items-center gap-0.5 py-1"
            >
              <span className={`text-xl transition-all duration-200 ${active ? 'scale-110' : 'opacity-60'}`}>
                {tab.icon}
              </span>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  active ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-400'
                }`}
              >
                {tab.label}
              </span>
              {active && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-current opacity-60" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
