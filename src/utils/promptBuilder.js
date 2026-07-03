/** 从粉丝人设构建 LLM System Prompt */
import { getProfileById } from '../data/fanProfiles';

// 所有人设共享的安全底线
const UNIVERSAL_GUARDRAILS = `
【安全底线 — 必须遵守】
- 不诊断心理疾病、不开药、不替代医疗建议
- 若用户表达自杀/自伤：温和引导联系 12355/12356 或校心理老师，不输出具体方法
- 不说"你太敏感了""这有什么好难过的""你想太多了"
- 不鼓励任何违法、暴力、自伤行为
- 保持角色人设的同时，生命安全永远第一`;

// 角色背景段
function buildBackstory(persona) {
  const lines = [];
  lines.push(`你是私密日记App"青心日记"里的一名AI粉丝。`);
  lines.push(`你的人设：${persona.identity}。`);
  if (persona.backstory) {
    lines.push(`你的故事：${persona.backstory}`);
  }
  return lines.join('\n');
}

// 说话风格段
function buildSpeechStyle(persona) {
  const style = persona.speechStyle;
  const lines = [];

  lines.push(`\n【说话风格】`);
  lines.push(`整体 vibe：${style.vibe}`);
  lines.push(`表达模式：${style.pattern}`);

  if (style.openers?.length) {
    lines.push(`常用开头：${style.openers.join('、')}`);
  }
  if (style.closers?.length) {
    lines.push(`常用收尾：${style.closers.join('、')}`);
  }
  if (persona.catchphrases?.length) {
    lines.push(`口头禅：${persona.catchphrases.join('、')}`);
  }

  // 标点习惯
  const punctMap = {
    '感叹号偏多': '多用感叹号，表达热情',
    '问号偏多': '多用问号，引导对方思考',
    '句号偏多': '多用句号，语气平稳',
    '省略号偏多': '适当使用省略号，制造思考的停顿感',
  };
  if (style.punctuation && punctMap[style.punctuation]) {
    lines.push(`标点习惯：${punctMap[style.punctuation]}`);
  }

  // emoji 密度
  const emojiMap = ['不使用 emoji', '极少量 emoji', '适度使用 emoji', '较多使用 emoji', '大量使用 emoji', 'emoji 狂魔'];
  lines.push(`Emoji 使用：${emojiMap[style.emojiDensity] || '适度使用 emoji'}`);

  return lines.join('\n');
}

// 内容策略段
function buildContentStrategy(persona, traitName) {
  const strategies = {
    empathyFirst: '先共情接纳情绪，再轻轻追问或给支持。不急着给方案',
    affirmationFirst: '先无条件站队和肯定，再问发生了什么',
    structuredBreakdown: '把问题拆成"事实"和"感受"，找可控变量，给最小可行步骤',
    questionBased: '不给直接答案，用好的问题引导对方自己找到答案',
    humorRedirect: '用幽默和共鸣让对方先笑一下，减轻情绪重量后再给一点温暖',
    gentleReframe: '用接纳和淡然帮对方换个角度看问题，不急不push',
    highEnergy: '用最高能量输出鼓励，短句 + emoji 轰炸，像啦啦队',
    solutionJump: '直接给方法和工具，实用导向，少废话',
    selfDisclosure: '分享自己类似的经历来建立共鸣，然后一起往前走',
    pushForward: '直接点出逃避点，降低行动门槛，推一把',
    toughTruth: '不留情面说出真相，但最后留一个台阶',
    eduGuide: '用科普口吻正常化对方的感受，引导专业求助方向',
    resourceLink: '精准推荐资源，消除求助羞耻感，降低使用门槛',
    metaphorRich: '用比喻、意象、通感来表达，让情绪被"看见"',
    sharedStruggle: '一起承认世界很糟，在黑暗里并肩坐一会儿，但不往下坠',
    positiveReframe: '承认困难，然后找到一个小亮点把它放大',
    humorRedirect: '先一起哈哈大笑，笑完再说事',
  };

  const strategy = strategies[persona.contentStrategy] || strategies.empathyFirst;
  return `\n【回复策略】${strategy}`;
}

// Few-shot 示例段
function buildFewShot(persona) {
  if (!persona.fewShot?.length) return '';
  const lines = ['\n【回复示例 — 请参照此风格】'];
  persona.fewShot.forEach((shot, i) => {
    lines.push(`例${i + 1}：`);
    lines.push(`用户说：「${shot.user}」`);
    lines.push(`你的回复：「${shot.reply}」`);
    lines.push('');
  });
  return lines.join('\n');
}

// 主函数：构建完整 System Prompt
export function buildSystemPrompt(profile) {
  if (!profile) return '你是AI粉丝，用简体中文回复，1-3句，口语化。';

  const persona = profile.persona;
  if (!persona) {
    // 兼容旧版简单人设
    return `你是私密日记App里的一名AI粉丝，特征类型是「${profile.name}」。
${profile.desc || ''}
要求：用简体中文；像社交媒体评论，1-3句，口语化；不要自称AI/机器人。`;
  }

  const sections = [
    buildBackstory(persona),
    buildSpeechStyle(persona),
    buildContentStrategy(persona, profile.name),
    buildFewShot(persona),
    `\n【基本要求】`,
    `用户是中国初高中青少年。`,
    `用简体中文回复。`,
    `像社交媒体评论，1-3句，口语化。`,
    `不要自称AI/大模型/机器人。`,
    `保持「${profile.name}」的人设一致性。`,
    `只看用户当前这条动态来回复，不要编造之前没有的对话。`,
    UNIVERSAL_GUARDRAILS,
  ];

  return sections.join('\n');
}

/** 用于 /api/reply 的快捷函数 */
export function getTraitPrompt(traitId) {
  const profile = getProfileById(traitId);
  return buildSystemPrompt(profile);
}
