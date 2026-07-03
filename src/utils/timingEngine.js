/** 真人化回复时序引擎
 *  模拟：看到帖 → 思考 → 打字 → 发送 四阶段
 *  + burst 聚类（同组粉丝集中回复）
 *  + 时段因子（深夜更慢）
 */

import { getProfileById } from '../data/fanProfiles';
import { getCategoryById } from './categoryUtils';

// ─── 时段因子：深夜回复更慢 ───
export function timeOfDayFactor() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 22) return 1.0;    // 正常
  if (hour >= 22 && hour < 24) return 1.25;   // 晚间稍慢
  return 1.6; // 凌晨很慢
}

// ─── 人设对应的思考速度描述 ───
const PROFILE_SPEED_FACTOR = {
  instant: 0.5,       // 啦啦队、站你：秒回
  casual: 1.0,        // 大多数：正常
  deep: 1.6,          // 冷静分析、提问者：要想一会儿
  procrastinator: 2.2, // 怀疑论者、天马行空：慢悠悠
};

/**
 * 计算单个粉丝的四阶段时序
 * @returns {{ readMs, thinkMs, typeMs, sendMs, totalMs, typingStartMs }}
 */
export function calculateHumanDelay(fanId, estimatedChars = 40) {
  const profile = getProfileById(fanId);
  const tp = profile?.timingProfile || { baseWPM: 180, readSec: [2, 6], thinkSec: [5, 12], profile: 'casual' };

  const tFactor = timeOfDayFactor();
  const speedFactor = PROFILE_SPEED_FACTOR[tp.profile] || 1.0;

  // 1. 看到帖子的时间（阅读）
  const readSec = randIn(tp.readSec || [2, 6]);

  // 2. 思考时间（受时段和性格影响）
  const thinkSec = randIn(tp.thinkSec || [5, 12]) * tFactor * speedFactor;

  // 3. 打字时间（基于 WPM 和回复长度）
  const typeSec = (estimatedChars / (tp.baseWPM || 180)) * 60;

  // 4. 发送延迟（很小）
  const sendSec = randIn([0.5, 1.5]);

  const readMs = Math.round(readSec * 1000);
  const thinkMs = Math.round(thinkSec * 1000);
  const typeMs = Math.round(typeSec * 1000);
  const sendMs = Math.round(sendSec * 1000);
  const totalMs = readMs + thinkMs + typeMs + sendMs;

  // typing 指示器出现时机：对方开始打字时
  const typingStartMs = readMs + thinkMs;

  return { readMs, thinkMs, typeMs, sendMs, totalMs, typingStartMs };
}

/**
 * Burst 聚类：同一个 burstGroup 的粉丝，把回复时间压缩到一起
 * 模拟"群聊里好几个人同时出现"的感觉
 */
export function computeBurstClusters(schedule) {
  const scheduleWithPhase = schedule.map((s) => {
    if (!s.willReply) return s;
    const phases = calculateHumanDelay(s.fanId, 35 + Math.floor(Math.random() * 40));
    return { ...s, phases };
  });

  // 按 burstGroup 分组
  const groups = {};
  scheduleWithPhase.forEach((s) => {
    if (!s.willReply) return;
    const profile = getProfileById(s.fanId);
    const group = profile?.timingProfile?.burstGroup || s.fanId;
    if (!groups[group]) groups[group] = [];
    groups[group].push(s);
  });

  // 对每组：如果组内 ≥2 人，压缩他们的延迟使回复集中出现
  const adjusted = new Map();
  Object.values(groups).forEach((members) => {
    if (members.length < 2) {
      members.forEach((m) => adjusted.set(m.fanId, m));
      return;
    }

    // 以第一个回复的人为 burst trigger，其他人跟随
    const sorted = [...members].sort((a, b) => a.phases.totalMs - b.phases.totalMs);
    const trigger = sorted[0];

    sorted.forEach((member, i) => {
      if (i === 0) {
        member.isBurstTrigger = true;
        member.burstPartnerIds = sorted.slice(1).map((m) => m.fanId);
        adjusted.set(member.fanId, member);
      } else {
        // 跟随者：trigger 到达后 1.5-5s 内出现
        const followDelayMs = 1500 + Math.random() * 3500;
        member.phases.totalMs = trigger.phases.totalMs + followDelayMs;
        member.phases.typingStartMs = trigger.phases.totalMs + (followDelayMs * 0.5);
        member.isBurstTrigger = false;
        member.burstPartnerIds = [trigger.fanId];
        adjusted.set(member.fanId, member);
      }
    });
  });

  return scheduleWithPhase.map((s) => adjusted.get(s.fanId) || s);
}

function randIn([min, max]) {
  return min + Math.random() * (max - min);
}
