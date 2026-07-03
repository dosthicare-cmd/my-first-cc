import { getTraitById } from '../data/fanTraits';

export function formatAudienceLabel(selectedIds) {
  if (!selectedIds?.length) return '选择谁能看';
  const names = selectedIds.map((id) => getTraitById(id)?.name).filter(Boolean);
  if (names.length === 1) return `分享给 ${names[0]}`;
  if (names.length === 2) return `分享给 ${names[0]}、${names[1]}`;
  return `分享给 ${names[0]}、${names[1]} 等 ${names.length} 人`;
}
