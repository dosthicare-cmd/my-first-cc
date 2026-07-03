import { Link } from 'react-router-dom';

const ITEMS = [
  { icon: '★', label: '收藏', to: '/feed' },
  { icon: '♡', label: '喜欢', to: '/feed' },
  { icon: '🔖', label: '存档', to: '/feed' },
  { icon: '⚙', label: '设置', to: '/me' },
];

export default function SideDrawer({ open, onClose }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-[1px]" onClick={onClose} />
      <div className="fixed left-4 top-[52px] z-50 w-52 overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-2xl">
        <ul className="py-1">
          {ITEMS.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3.5 text-[15px] font-medium hover:bg-neutral-50 active:bg-neutral-100"
              >
                <span className="w-5 text-center text-neutral-500">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
