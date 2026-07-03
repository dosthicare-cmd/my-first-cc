/** 分类工具函数 */
import { FAN_CATEGORIES, getProfilesByCategory, getProfileById } from '../data/fanProfiles';

export function getCategoryById(catId) {
  return FAN_CATEGORIES.find((c) => c.id === catId);
}

export function getCategoryByProfileId(fanId) {
  const profile = getProfileById(fanId);
  if (!profile) return null;
  return getCategoryById(profile.category);
}

export function getCategoryLabel(categoryId) {
  const cat = getCategoryById(categoryId);
  return cat ? cat.name : '';
}

export function getCategoryColor(categoryId) {
  const cat = getCategoryById(categoryId);
  return cat ? cat.color : '#a3a3a3';
}

export function getCategoryEmoji(categoryId) {
  const cat = getCategoryById(categoryId);
  return cat ? cat.emoji : '💬';
}

/** 获取两个粉丝之间的关系标签 */
export function getDynamicsLabel(aId, bId) {
  const a = getProfileById(aId);
  if (!a) return null;
  // 查找 chemistry
  const chem = a.dynamics.chemistry.find((c) => c.with === bId);
  if (chem) return { type: 'chemistry', label: chem.label, dynamic: chem.dynamic };
  // 查找 rivalry
  if (a.dynamics.rivalries.includes(bId)) {
    const b = getProfileById(bId);
    return { type: 'rivalry', label: `⚡ ${a.name} × ${b?.name || bId}：观点碰撞`, dynamic: 'tension' };
  }
  return null;
}

/** 按类别分组粉丝 */
export function groupProfilesByCategory(profileIds) {
  const groups = {};
  for (const id of profileIds) {
    const profile = getProfileById(id);
    if (!profile) continue;
    const catId = profile.category;
    if (!groups[catId]) {
      groups[catId] = { category: getCategoryById(catId), profiles: [] };
    }
    groups[catId].profiles.push(profile);
  }
  return Object.values(groups);
}
