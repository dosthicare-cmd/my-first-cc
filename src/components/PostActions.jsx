/** X / SocialAI 式互动图标行（原型装饰） */
export default function PostActions({ replyCount = 0 }) {
  const icons = [
    { icon: '💬', label: replyCount || '' },
    { icon: '🔁', label: '' },
    { icon: '♡', label: '' },
    { icon: '🔖', label: '' },
    { icon: '↗', label: '' },
  ];
  return (
    <div className="mt-3 flex max-w-[280px] justify-between text-neutral-400">
      {icons.map(({ icon, label }) => (
        <button key={icon} type="button" className="flex items-center gap-1 text-[17px] hover:text-neutral-600">
          {icon}
          {label ? <span className="text-xs">{label}</span> : null}
        </button>
      ))}
    </div>
  );
}
