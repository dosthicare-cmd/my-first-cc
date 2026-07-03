import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import { FAN_TRAITS } from '../data/fanTraits';
import { useApp } from '../store/AppContext';

export default function MyFollowers() {
  const navigate = useNavigate();
  const { myFanIds, setMyFans } = useApp();
  const [selected, setSelected] = useState(new Set(myFanIds));
  const [editing, setEditing] = useState(false);

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = () => {
    if (selected.size < 1) return;
    setMyFans([...selected]);
    setEditing(false);
  };

  return (
    <PhoneShell className="min-h-dvh bg-black text-white">
      <header className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
        <button type="button" onClick={() => navigate('/feed')} className="text-[15px] text-neutral-300">
          ← 返回
        </button>
        <span className="font-bold">你的粉丝</span>
        <span className="w-10" />
      </header>

      {!editing ? (
        <>
          <div className="flex flex-wrap gap-2 px-4 py-6">
            {myFanIds.map((id) => {
              const t = FAN_TRAITS.find((x) => x.id === id);
              if (!t) return null;
              return (
                <span
                  key={id}
                  className="rounded-full border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium"
                >
                  {t.emoji} {t.name}
                </span>
              );
            })}
          </div>
          <div className="px-4">
            <button
              type="button"
              onClick={() => {
                setSelected(new Set(myFanIds));
                setEditing(true);
              }}
              className="w-full rounded-full border border-neutral-600 py-3 text-sm font-semibold"
            >
              调整粉丝阵容
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="px-4 py-3 text-center text-xs text-neutral-500">点选特征芯片 · {selected.size} 已选</p>
          <div className="flex flex-wrap content-start justify-center gap-2 px-4 pb-24">
            {FAN_TRAITS.map((t) => {
              const on = selected.has(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggle(t.id)}
                  className={`rounded-full border px-4 py-2.5 text-sm font-medium transition active:scale-95 ${
                    on ? 'border-white bg-white text-black' : 'border-neutral-700 bg-neutral-900 text-neutral-200'
                  }`}
                >
                  {t.emoji} {t.name}
                </button>
              );
            })}
          </div>
          <div className="safe-bottom fixed bottom-0 left-1/2 flex w-full max-w-phone -translate-x-1/2 gap-2 border-t border-neutral-800 bg-black px-4 py-3">
            <button type="button" onClick={() => setEditing(false)} className="flex-1 rounded-full border border-neutral-600 py-3 text-sm">
              取消
            </button>
            <button
              type="button"
              disabled={selected.size < 1}
              onClick={save}
              className="flex-1 rounded-full bg-white py-3 text-sm font-bold text-black disabled:opacity-40"
            >
              保存
            </button>
          </div>
        </>
      )}
    </PhoneShell>
  );
}
