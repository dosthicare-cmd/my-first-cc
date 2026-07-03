import { useNavigate } from 'react-router-dom';
import PhoneShell from '../components/PhoneShell';
import { useApp } from '../store/AppContext';

export default function Welcome() {
  const navigate = useNavigate();
  const { demoLogin, onboardingDone } = useApp();

  const enter = () => {
    demoLogin();
    navigate(onboardingDone ? '/feed' : '/onboarding');
  };

  return (
    <PhoneShell className="flex min-h-dvh flex-col bg-black text-white">
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div className="mb-8 text-6xl">🌊</div>
        <h1 className="text-3xl font-black tracking-tight">青心日记</h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
          只有你一个是真人
          <br />
          选一群 AI 粉丝 · 随便碎碎念
        </p>
        <button
          type="button"
          onClick={enter}
          className="mt-10 w-full rounded-full bg-white py-4 text-base font-bold text-black active:scale-[0.98]"
        >
          进入
        </button>
        <p className="mt-4 text-[11px] text-neutral-600">演示版 · 数据存本机</p>
      </div>
    </PhoneShell>
  );
}
