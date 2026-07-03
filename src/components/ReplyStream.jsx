export default function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1.5 w-1.5 rounded-full bg-neutral-400 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

export function GlobalWaitingRow() {
  return (
    <div className="flex justify-center border-b border-neutral-100 py-6">
      <TypingDots />
    </div>
  );
}

export function TypingReplyRow({ trait, phase }) {
  const phaseMessages = {
    reading: '刚刚看到...',
    thinking: '正在想...',
    typing: '正在输入',
  };
  const phaseEmoji = {
    reading: '👀',
    thinking: '🤔',
    typing: '⌨️',
  };

  const message = phaseMessages[phase] || '正在输入';
  const isReading = phase === 'reading';

  return (
    <div className={`flex gap-3 px-4 py-3 ${isReading ? '' : 'animate-pulse'}`}>
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg transition-all duration-500"
        style={{
          backgroundColor: isReading ? '#f0fdf4' : '#f5f5f5',
          transform: isReading ? 'scale(0.95)' : 'scale(1)',
        }}
      >
        {isReading ? phaseEmoji[phase] : (trait?.emoji || '💬')}
      </div>
      <div className="flex-1 pt-1">
        <div className="text-sm font-bold text-neutral-800">{trait?.name || '粉丝'}</div>
        <div className="mt-1 text-sm text-neutral-400">
          {message}
          {phase === 'typing' && <TypingDots />}
          {isReading && <span className="ml-1 text-xs text-neutral-300">刚刚刷到</span>}
        </div>
      </div>
    </div>
  );
}
