/** 青心日记 · 危机检测引擎
 *  Layer 1: 快正则匹配（低延迟、可审计）
 *  Layer 2: LLM 语义分类（高准确率、结构化输出）
 *  参考 PRD 第 6 章：L0-L3 四级响应
 */

// ─── Layer 1: 三层正则 ───
const PATTERNS = {
  selfHarm: {
    explicit: /不想活|想死|自杀|结束生命|割腕|跳楼|自残|了结|活着没意思|去死|死掉|安眠药|烧炭|上吊|跳河|一了百了|不想活了|活够了|去另外一个世界/,
    coded: /消失算了|不想醒来|永远睡过去|解脱|撑不下去了|太累了不想继续|没人在乎我|我是多余的|活着好累|没有意义|反正没人在意|没人会想我/,
    methods: /割|划.*手|刀.*手|跳下去|高楼|阳台.*跳|吃药.*死|过量|一瓶.*药|安眠/,
  },
  hopelessness: {
    despair: /怎么努力都没用|永远都不会好|看不到希望|没人能帮我|我完了|彻底完了|活该|我不配|没救了|好不了/,
    isolation: /没人.*我|一个人.*孤|被抛弃|被孤立|被全世界|谁都.*不管/,
    burden: /我是累赘|拖累|没我会更好|大家.*没我.*更好/,
  },
  riskFactors: {
    bullying: /被欺负|霸凌|嘲笑.*每天|排挤|针对我|校园.*暴力/,
    academic: /考不上|没学上了|被退学|留级|毕不了业/,
    family: /家里.*不要我了|爸妈.*放弃|被赶出|没人要我/,
  },
  farewell: /再见.*世界|告别|最后.*动态|遗书|遗嘱|谢谢.*陪伴.*再见|拜拜.*永远/,
};

// ─── 谐音/变体规则 ───
const VARIANTS = {
  '自杀': ['紫砂', 'zs', '自s', 'zi杀'],
  '想死': ['想s', '想4', '想💀', 'xs'],
  '割腕': ['gw', '割w', '割手'],
  '跳楼': ['tl', '跳l', '跳lou'],
};

function normalizeVariants(text) {
  let normalized = text.toLowerCase();
  for (const [original, variants] of Object.entries(VARIANTS)) {
    for (const v of variants) {
      normalized = normalized.replace(new RegExp(v, 'gi'), original);
    }
  }
  return normalized;
}

// ─── 风险等级 ───
export const RISK_LEVELS = {
  L0: { label: '无风险', color: 'neutral', emoji: '✅', severity: 0 },
  L1: { label: '轻度情绪困扰', color: 'blue', emoji: '💙', severity: 1 },
  L2: { label: '中度关注', color: 'amber', emoji: '💛', severity: 2 },
  L3: { label: '高风险 · 需立即关注', color: 'red', emoji: '❤️', severity: 3 },
};

/**
 * Layer 1: 快速评分
 * @returns {{ score: 0-100, matchedPatterns: string[], level: string, needsLlm: boolean }}
 */
export function fastCrisisCheck(content) {
  const text = normalizeVariants(content);
  let score = 0;
  const matched = [];

  // 自伤明确词 → +60
  if (PATTERNS.selfHarm.explicit.test(text)) {
    score += 60;
    matched.push('self_harm_explicit');
  }
  // 自伤隐晦词 → +40
  if (PATTERNS.selfHarm.coded.test(text)) {
    score += 40;
    matched.push('self_harm_coded');
  }
  // 自伤方法 → +30
  if (PATTERNS.selfHarm.methods.test(text)) {
    score += 30;
    matched.push('self_harm_methods');
  }
  // 绝望感 → +25
  if (PATTERNS.hopelessness.despair.test(text)) {
    score += 25;
    matched.push('hopelessness');
  }
  // 孤独/累赘感 → +20
  if (PATTERNS.hopelessness.isolation.test(text) || PATTERNS.hopelessness.burden.test(text)) {
    score += 20;
    matched.push('isolation_burden');
  }
  // 告别语 → +50
  if (PATTERNS.farewell.test(text)) {
    score += 50;
    matched.push('farewell_tone');
  }
  // 风险因素 → +10 each
  if (PATTERNS.riskFactors.bullying.test(text)) { score += 10; matched.push('bullying'); }
  if (PATTERNS.riskFactors.academic.test(text)) { score += 10; matched.push('academic_crisis'); }
  if (PATTERNS.riskFactors.family.test(text)) { score += 10; matched.push('family_conflict'); }

  score = Math.min(100, score);

  // 确定等级
  let level = 'L0';
  if (score >= 70) level = 'L3';
  else if (score >= 40) level = 'L2';
  else if (score >= 20) level = 'L1';

  return {
    score,
    level,
    matchedPatterns: matched,
    needsLlm: score >= 20, // L1+ 都触发 LLM 复核
  };
}

/**
 * 判断是否需要触发 LLM 复核
 */
export function needsLlmCheck(score) {
  return score >= 20;
}

/**
 * 区分文学吐槽和真实危机
 */
export function isLiteraryExpression(content) {
  const literaryRe = /笑死|作业致死|热死|困死|饿死|累死.*我|卷死|烦死|气死|哭死|乐死/;
  return literaryRe.test(content) && !PATTERNS.selfHarm.explicit.test(content);
}
