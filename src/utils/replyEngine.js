import { getTraitById } from '../data/fanTraits';
import { computeBurstClusters } from './timingEngine';

// 危机关键词 — 三层
const CRISIS_PATTERNS = {
  explicit: /不想活|想死|自杀|结束生命|割腕|跳楼|自残|了结|活着没意思|去死|死掉|安眠药|烧炭|上吊|跳河|一了百了/,
  coded: /消失算了|不想醒来|永远睡过去|解脱|撑不下去了|太累了不想继续|没人在乎我|我是多余的|活着好累|没有意义/,
  hopelessness: /怎么努力都没用|永远都不会好|看不到希望|没人能帮我|我完了|彻底完了|活该|我不配/,
};

export function detectCrisis(content) {
  return CRISIS_PATTERNS.explicit.test(content) || CRISIS_PATTERNS.coded.test(content);
}

export function getCrisisScore(content) {
  let score = 0;
  if (CRISIS_PATTERNS.explicit.test(content)) score += 60;
  if (CRISIS_PATTERNS.coded.test(content)) score += 40;
  if (CRISIS_PATTERNS.hopelessness.test(content)) score += 20;
  return Math.min(100, score);
}

/** 决定哪些粉丝会回复 + 四阶段真人化延迟 */
export function planReplies(audienceFanIds, postContent) {
  const crisis = detectCrisis(postContent);
  const crisisBoost = ['gentle-listen', 'psy-edu', 'resource-guide', 'always-you'];

  // 先计算每个粉丝的基础回复意愿
  const planned = audienceFanIds.map((fanId) => {
    const trait = getTraitById(fanId);
    if (!trait) return { fanId, willReply: false, delayMs: 0 };

    let chance = trait.replyChance;
    if (crisis && crisisBoost.includes(fanId)) chance = 1;
    if (crisis && trait.urgency === 'high') chance = Math.max(chance, 0.95);

    const willReply = Math.random() < chance;

    return {
      fanId,
      willReply,
      traitName: trait.name,
      // 临时值，后面由 timingEngine 覆盖
      delayMs: 0,
      typingLeadMs: 0,
    };
  });

  // 使用 timingEngine 计算四阶段时序 + burst 聚类
  return computeBurstClusters(planned).map((s) => {
    if (!s.willReply || !s.phases) return s;
    return {
      ...s,
      delayMs: Math.round(s.phases.totalMs),
      typingLeadMs: Math.round(s.phases.typingStartMs),
    };
  });
}

export function getPendingSchedule(post) {
  const replied = new Set((post.replies || []).map((r) => r.fanId));
  const elapsed = Date.now() - new Date(post.createdAt).getTime();
  const schedule = post.replySchedule || [];

  return schedule
    .filter((s) => s.willReply && !replied.has(s.fanId))
    .map((s) => {
      const remainingMs = Math.max(400, s.delayMs - elapsed);
      const phasesAdjusted = s.phases ? {
        readMs: Math.max(200, (s.phases.readMs || 2000) - elapsed),
        thinkMs: Math.max(300, (s.phases.thinkMs || 3000) - elapsed),
        typeMs: Math.max(400, (s.phases.typeMs || 2000) - elapsed),
        totalMs: remainingMs,
        typingStartMs: Math.max(400, (s.phases.typingStartMs || 1500) - elapsed),
      } : null;
      return {
        ...s,
        delayMs: remainingMs,
        typingLeadMs: Math.max(400, (s.typingLeadMs || 1500) - elapsed * 0.5),
        phases: phasesAdjusted,
      };
    })
    .sort((a, b) => a.delayMs - b.delayMs);
}
