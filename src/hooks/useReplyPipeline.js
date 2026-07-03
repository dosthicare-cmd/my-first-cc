import { useEffect, useState } from 'react';
import { fetchFanReply } from '../services/generateReply';
import { getTraitById } from '../data/fanTraits';
import { getPendingSchedule } from '../utils/replyEngine';

export function useReplyPipeline(post, { appendReply, finishReplyStream }) {
  const [typingFanIds, setTypingFanIds] = useState([]);
  // 新增：每个正在输入的粉丝的当前阶段
  const [typingPhases, setTypingPhases] = useState({});

  useEffect(() => {
    if (!post || post.replyStatus === 'done') return undefined;

    const pending = getPendingSchedule(post);
    if (pending.length === 0) {
      finishReplyStream(post.id);
      return undefined;
    }

    let cancelled = false;
    const timers = [];

    pending.forEach((slot) => {
      // typing 开始时间
      const typingAt = Math.max(0, slot.typingLeadMs || 1000);
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          setTypingFanIds((prev) => (prev.includes(slot.fanId) ? prev : [...prev, slot.fanId]));
          setTypingPhases((prev) => ({
            ...prev,
            [slot.fanId]: slot.phases ? 'reading' : 'thinking',
          }));
        }, typingAt)
      );

      // 阶段过渡：reading → thinking → typing
      if (slot.phases) {
        const thinkAt = typingAt + (slot.phases.readMs || 800);
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            setTypingPhases((prev) => ({ ...prev, [slot.fanId]: 'thinking' }));
          }, thinkAt)
        );

        const typeAt = thinkAt + (slot.phases.thinkMs || 1500);
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            setTypingPhases((prev) => ({ ...prev, [slot.fanId]: 'typing' }));
          }, typeAt)
        );
      }

      // 回复到达
      timers.push(
        setTimeout(async () => {
          if (cancelled) return;
          setTypingFanIds((prev) => prev.filter((id) => id !== slot.fanId));
          setTypingPhases((prev) => {
            const next = { ...prev };
            delete next[slot.fanId];
            return next;
          });
          const { text, isCrisis, source } = await fetchFanReply({
            fanId: slot.fanId,
            postContent: post.content,
            mood: post.mood,
          });
          if (cancelled) return;
          const trait = getTraitById(slot.fanId);
          appendReply(post.id, {
            id: `r-${slot.fanId}-${Date.now()}`,
            fanId: slot.fanId,
            traitName: trait?.name,
            emoji: trait?.emoji,
            color: trait?.color,
            text,
            isCrisis,
            source,
            liked: false,
            arrivedAt: new Date().toISOString(),
          });
        }, slot.delayMs)
      );
    });

    const maxDelay = Math.max(...pending.map((p) => p.delayMs));
    timers.push(
      setTimeout(() => {
        if (cancelled) return;
        setTypingFanIds([]);
        setTypingPhases({});
        finishReplyStream(post.id);
      }, maxDelay + 2500)
    );

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [post?.id, post?.replyStatus]);

  return { typingFanIds, typingPhases };
}
