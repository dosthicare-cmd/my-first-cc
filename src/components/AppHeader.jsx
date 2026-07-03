import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SideDrawer from './SideDrawer';
import UserAvatar from './UserAvatar';

export default function AppHeader({ title = '青心日记', showBack, onBack }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-neutral-100 bg-white/90 px-4 py-3 backdrop-blur-md">
        {showBack ? (
          <button type="button" onClick={onBack || (() => navigate(-1))} className="text-[15px] font-medium">
            ← 返回
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex flex-col gap-[5px] p-1"
            aria-label="菜单"
          >
            <span className="block h-[2px] w-[18px] rounded-full bg-black" />
            <span className="block h-[2px] w-[18px] rounded-full bg-black" />
          </button>
        )}

        <h1 className="absolute left-1/2 -translate-x-1/2 text-[17px] font-bold tracking-tight">
          {title}
        </h1>

        <div className="flex items-center gap-3">
          <button type="button" className="text-lg text-neutral-700" aria-label="通知">
            🔔
          </button>
          <button type="button" onClick={() => navigate('/feed')} aria-label="主页">
            <UserAvatar size="sm" />
          </button>
        </div>
      </header>
      <SideDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
