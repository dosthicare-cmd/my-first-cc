export default function UserAvatar({ size = 'md', emoji = '🌊' }) {
  const sizes = {
    sm: 'h-9 w-9 text-sm',
    md: 'h-11 w-11 text-base',
    lg: 'h-16 w-16 text-2xl',
    xl: 'h-24 w-24 text-4xl',
  };
  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 via-fuchsia-400 to-pink-400 shadow-sm ring-2 ring-white`}
    >
      {emoji}
    </div>
  );
}
