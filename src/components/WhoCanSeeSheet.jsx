import { getTraitById } from '../data/fanTraits';
import { getProfileById } from '../data/fanProfiles';
import { getCategoryById } from '../utils/categoryUtils';

export default function WhoCanSeeSheet({ open, fanIds, selectedIds, onChange, onClose }) {
  if (!open) return null;

  const toggle = (id) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length === 1) return;
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  // 按类别分组
  const grouped = {};
  for (const id of fanIds) {
    const profile = getProfileById(id) || getTraitById(id);
    if (!profile) continue;
    const cat = profile.category || 'other';
    if (!grouped[cat]) grouped[cat] = { profiles: [], cat };
    grouped[cat].profiles.push({ id, name: profile.name, emoji: profile.emoji, category: cat });
  }

  const groups = Object.values(grouped);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className="safe-bottom w-full max-w-phone rounded-t-3xl bg-white px-4 pb-8 pt-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-neutral-200" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">分享给谁</h3>
          <button type="button" onClick={() => onChange([...fanIds])} className="text-sm font-medium text-blue-500">
            全选
          </button>
        </div>
        <p className="mb-4 text-xs text-neutral-400">只有勾选的 AI 粉丝会看到并可能回复（也可能选择沉默）</p>

        <div className="max-h-[55vh] overflow-y-auto space-y-4">
          {groups.map((group) => {
            const catInfo = getCategoryById(group.cat);
            return (
              <div key={group.cat}>
                {catInfo && (
                  <p className="mb-2 text-xs font-semibold text-neutral-400">
                    {catInfo.emoji} {catInfo.name}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {group.profiles.map(({ id, name, emoji }) => {
                    const on = selectedIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggle(id)}
                        className={`rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-95 ${
                          on ? 'border-black bg-black text-white' : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300'
                        }`}
                      >
                        {emoji} {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-black py-3.5 font-bold text-white"
        >
          好了 · {selectedIds.length} 人可见
        </button>
      </div>
    </div>
  );
}
