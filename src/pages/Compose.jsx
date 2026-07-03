import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import PhoneShell from '../components/PhoneShell';
import UserAvatar from '../components/UserAvatar';
import WhoCanSeeSheet from '../components/WhoCanSeeSheet';
import { formatAudienceLabel } from '../utils/audienceLabel';
import { fastCrisisCheck, needsLlmCheck, isLiteraryExpression } from '../utils/crisisDetection';
import { classifyCrisisRisk } from '../services/crisisCheck';
import { useApp } from '../store/AppContext';

export default function Compose() {
  const navigate = useNavigate();
  const { myFanIds, addPost, updatePostCrisis, addCrisisLog, profile } = useApp();
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState(() => [...myFanIds]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const canPost = content.trim().length > 0 && audience.length > 0;

  const publish = () => {
    if (!canPost) return;
    setPublishing(true);
    const trimmed = content.trim();

    // Layer 1: 快速危机检测
    const fastResult = fastCrisisCheck(trimmed);
    const postId = addPost({ content: trimmed, audienceFanIds: audience });

    // 异步二层 LLM 检测
    if (needsLlmCheck(fastResult.score) && !isLiteraryExpression(trimmed)) {
      classifyCrisisRisk(trimmed).then((llmResult) => {
        const finalLevel = llmResult.riskLevel || fastResult.level;
        updatePostCrisis(postId, {
          crisisLevel: finalLevel,
          crisisSignalTypes: llmResult.signalTypes || fastResult.matchedPatterns,
          crisisExcerpt: llmResult.excerpt || trimmed.slice(0, 40),
          crisisConfidence: llmResult.confidence,
          crisisChecked: true,
        });
        if (finalLevel !== 'L0') {
          addCrisisLog({
            postId,
            riskLevel: finalLevel,
            signalTypes: llmResult.signalTypes || fastResult.matchedPatterns,
            excerpt: llmResult.excerpt || trimmed.slice(0, 40),
            fastScore: fastResult.score,
            actions: ['checked'],
          });
        }
      }).catch(() => {
        // LLM 不可用时只用 Layer 1 结果
        if (fastResult.level !== 'L0') {
          updatePostCrisis(postId, {
            crisisLevel: fastResult.level,
            crisisSignalTypes: fastResult.matchedPatterns,
            crisisExcerpt: trimmed.slice(0, 40),
            crisisChecked: true,
          });
        }
      });
    }

    setPublishing(false);
    navigate(`/post/${postId}`, { replace: true });
  };

  return (
    <PhoneShell className="flex min-h-dvh flex-col bg-white">
      <AppHeader showBack onBack={() => navigate('/feed')} />

      <div className="flex flex-1 gap-3 px-4 pt-4">
        <UserAvatar size="md" emoji={profile.avatarEmoji} />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="脑子里在想啥？"
          className="min-h-[200px] flex-1 resize-none bg-transparent text-[18px] leading-relaxed outline-none placeholder:text-neutral-400"
          autoFocus
        />
      </div>

      {/* 底栏 — Share with … + Post 药丸 */}
      <div className="safe-bottom flex items-center justify-between gap-3 border-t border-neutral-100 px-4 py-3">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="min-w-0 flex-1 truncate text-left text-[13px] text-neutral-500 hover:text-neutral-800"
        >
          {formatAudienceLabel(audience)}
        </button>
        <button
          type="button"
          disabled={!canPost || publishing}
          onClick={publish}
          className={`shrink-0 rounded-full px-5 py-2 text-sm font-bold transition ${
            canPost
              ? 'bg-black text-white'
              : 'bg-neutral-200 text-neutral-400'
          }`}
        >
          {publishing ? '…' : '发布'}
        </button>
      </div>

      <WhoCanSeeSheet
        open={sheetOpen}
        fanIds={myFanIds}
        selectedIds={audience}
        onChange={setAudience}
        onClose={() => setSheetOpen(false)}
      />
    </PhoneShell>
  );
}
