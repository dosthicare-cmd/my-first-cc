/** @deprecated 请使用 fanProfiles.js — 此文件保留用于向后兼容 */
import { FAN_PROFILES, RECOMMENDED_FAN_IDS as NEW_RECOMMENDED, getProfileById as newGetProfile } from './fanProfiles';
import { getTraitPrompt as newGetTraitPrompt } from '../utils/promptBuilder';

// 旧版 ID → 新版 ID 迁移映射
const ID_MAP = {
  'supporters': 'cheer-bot',
  'super-fans': 'always-you',
  'cheerleaders': 'cheer-bot',
  'joker': 'joker-allstar',
  'jokesters': 'joker-allstar',
  'self-mock': 'joker-allstar',
  'trolls': 'peer-vent',
  'sarcastic': 'peer-vent',
  'critics': 'skeptics',
  'thinkers': 'skeptics',
  'replay': 'calm-analysis',
  'debaters': 'skeptics',
  'pessimists': 'doom-squad',
  'doomers': 'doom-squad',
  'brutal-honest': 'hard-truth',
  'zen': 'zen-comfort',
  'optimists': 'optimist',
};

// 向后兼容：返回旧格式（简化版）
export const FAN_TRAITS = FAN_PROFILES.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  desc: p.persona?.identity || '',
  emoji: p.emoji,
  color: p.color,
  replyChance: p.replyChance,
  urgency: p.urgency,
  delaySec: p.timingProfile
    ? [p.timingProfile.readSec[0] + p.timingProfile.thinkSec[0], p.timingProfile.readSec[1] + p.timingProfile.thinkSec[1] + (p.timingProfile.baseWPM > 180 ? 15 : 25)]
    : [12, 35],
}));

export const FAN_CATEGORIES = [
  '温暖港湾', '清醒军师', '快乐源泉', '学习战线',
  '校园人间', '成长铁锤', '心理护航', '奇奇怪怪',
];

export const RECOMMENDED_FAN_IDS = [...NEW_RECOMMENDED];

/** 兼容旧版 getTraitById，自动迁移旧 ID */
export function getTraitById(id) {
  const mappedId = ID_MAP[id] || id;
  const profile = newGetProfile(mappedId);
  if (!profile) return null;
  return {
    id: profile.id,
    name: profile.name,
    category: profile.category,
    desc: profile.persona?.identity || '',
    emoji: profile.emoji,
    color: profile.color,
    replyChance: profile.replyChance,
    urgency: profile.urgency,
    delaySec: profile.timingProfile
      ? [profile.timingProfile.readSec[0] + profile.timingProfile.thinkSec[0], profile.timingProfile.readSec[1] + profile.timingProfile.thinkSec[1] + 20]
      : [12, 35],
  };
}

/** 使用新版详细的 system prompt */
export function getTraitPrompt(traitOrId) {
  const id = typeof traitOrId === 'string' ? traitOrId : traitOrId?.id;
  const mappedId = ID_MAP[id] || id;
  return newGetTraitPrompt(mappedId);
}

/** 迁移旧版存储的粉丝 ID 列表 */
export function migrateFanIds(oldIds) {
  return oldIds.map((id) => ID_MAP[id] || id).filter(Boolean);
}
