import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import UserAvatar from '../components/UserAvatar';
import { useApp } from '../store/AppContext';

const AVATARS = ['🌊', '🦋', '🌙', '🔥', '💜', '🐱', '🎧', '✨'];

export default function EditProfile() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useApp();
  const [form, setForm] = useState({ ...profile });

  const save = () => {
    updateProfile(form);
    navigate('/feed');
  };

  return (
    <PhoneShell className="min-h-dvh bg-white">
      <header className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
        <button type="button" onClick={() => navigate(-1)} className="text-[15px] text-blue-500">
          取消
        </button>
        <span className="font-bold">编辑资料</span>
        <button type="button" onClick={save} className="text-[15px] font-semibold text-blue-500">
          完成
        </button>
      </header>

      <div className="flex flex-col items-center border-b border-neutral-100 py-8">
        <UserAvatar size="xl" emoji={form.avatarEmoji} />
        <p className="mt-3 text-sm text-blue-500">换头像</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2 px-6">
          {AVATARS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setForm((f) => ({ ...f, avatarEmoji: e }))}
              className={`rounded-full px-3 py-1 text-xl ${
                form.avatarEmoji === e ? 'ring-2 ring-black' : 'bg-neutral-100'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-neutral-100">
        {[
          { key: 'nickname', label: '昵称' },
          { key: 'handle', label: '用户名' },
          { key: 'bio', label: '简介', multiline: true },
        ].map(({ key, label, multiline }) => (
          <label key={key} className="flex gap-4 px-4 py-4">
            <span className="w-16 shrink-0 pt-0.5 text-neutral-500">{label}</span>
            {multiline ? (
              <textarea
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                rows={3}
                className="flex-1 resize-none bg-transparent text-[15px] outline-none"
              />
            ) : (
              <input
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="flex-1 bg-transparent text-[15px] outline-none"
              />
            )}
          </label>
        ))}
      </div>
    </PhoneShell>
  );
}
