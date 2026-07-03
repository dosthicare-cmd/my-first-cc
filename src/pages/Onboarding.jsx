import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import { FAN_PROFILES, FAN_CATEGORIES } from '../data/fanProfiles';
import { useApp } from '../store/AppContext';

export default function Onboarding() {
  const navigate = useNavigate();
  const { completeOnboarding, skipOnboardingRecommended } = useApp();
  const [selected, setSelected] = useState(new Set());
  const [filterCat, setFilterCat] = useState(null);

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finish = () => {
    if (selected.size < 1) return;
    completeOnboarding([...selected]);
    navigate('/compose');
  };

  const skip = () => {
    skipOnboardingRecommended();
    navigate('/compose');
  };

  const filteredProfiles = useMemo(
    () => (filterCat ? FAN_PROFILES.filter((f) => f.category === filterCat) : FAN_PROFILES),
    [filterCat]
  );

  return (
    <PhoneShell className="flex min-h-dvh flex-col bg-black text-white">
      <header className="flex items-center justify-between px-4 py-3">
        <span className="text-sm text-neutral-500">青心日记</span>
        <h1 className="text-base font-semibold">选你的粉丝</h1>
        <button
          type="button"
          onClick={selected.size >= 1 ? finish : skip}
          className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black"
        >
          {selected.size >= 1 ? `好了 (${selected.size})` : '跳过'}
        </button>
      </header>

      <p className="px-4 text-center text-xs text-neutral-500">
        选标签，定调性 · 不同粉丝回复速度和概率都不同
      </p>

      {/* 类别筛选 */}
      <div className="mt-3 flex gap-1.5 overflow-x-auto px-4 pb-2 scrollbar-hide">
        <button
          type="button"
          onClick={() => setFilterCat(null)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
            !filterCat ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300'
          }`}
        >
          全部
        </button>
        {FAN_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterCat(filterCat === cat.id ? null : cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filterCat === cat.id
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-neutral-300'
            }`}
          >
            {cat.emoji} {cat.name}
          </button>
        ))}
      </div>

      {/* 粉丝标签 — 简洁圆角 chip */}
      <div className="flex flex-1 flex-wrap content-start gap-2 overflow-y-auto px-4 py-4">
        {filteredProfiles.map((t) => {
          const on = selected.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-all active:scale-95 ${
                on
                  ? 'border-white bg-white text-black shadow-lg shadow-white/10'
                  : 'border-neutral-700 bg-neutral-900 text-neutral-200 hover:border-neutral-500'
              }`}
            >
              <span className="mr-1.5">{t.emoji}</span>
              {t.name}
            </button>
          );
        })}
      </div>

      {/* 底栏 */}
      <div className="safe-bottom border-t border-neutral-800 px-4 py-4">
        <button
          type="button"
          disabled={selected.size < 1}
          onClick={finish}
          className="w-full rounded-full bg-white py-3.5 font-semibold text-black disabled:opacity-30"
        >
          完成 · {selected.size > 0 ? `已选 ${selected.size} 人` : '至少选 1 人'}
        </button>
        <button type="button" onClick={skip} className="mt-2 w-full py-2 text-xs text-neutral-500">
          使用推荐 8 人组合
        </button>
      </div>
    </PhoneShell>
  );
}
