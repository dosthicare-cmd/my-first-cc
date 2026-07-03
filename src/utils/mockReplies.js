import { getTraitById } from '../data/fanTraits';

const REPLY_TEMPLATES = {
  'gentle-listen': [
    '听起来你今天真的挺不容易的，愿意多说一点吗？',
    '你的感受是真实的，不用急着把它「变好」。',
  ],
  'calm-analysis': [
    '如果把这件事拆成「事实」和「你的担心」，你觉得分别是什么？',
    '也许我们可以先看看，哪些是可控的一小步。',
  ],
  'joker': [
    '作业致死这梗我懂，但你还在这儿吐槽，说明战斗力还在！',
    '先喝口水，地球不会因为你一次考砸就停转。',
  ],
  'study-senior': [
    '错题本比分数更值得看，今晚先挑一道搞懂就够。',
    '节奏比刷题量重要，明天试试 25 分钟专注一块内容。',
  ],
  'peer-vent': [
    '懂的，班里那种氛围有时候真的窒息。',
    '你不是一个人有这种感觉，很多人都憋着没说。',
  ],
  'tough-love': [
    '难受可以，但别一个人扛到半夜，明天找个人说说。',
    '你现在需要的是被听见，还是需要一个具体办法？',
  ],
  'psy-edu': [
    '情绪起伏很正常。若持续两周以上睡不好、不想动，可以找校心理老师聊聊。',
    '需要时：12355 青少年服务热线、全国心理援助热线 12356。',
  ],
  zen: ['慢慢来，今天能说出来就已经很好了。', '不必和任何人比，先照顾好此刻的自己。'],
  default: ['谢谢你的分享，我在认真听。', '这条动态只有你能看到，放心说。'],
};

export function generateMockReplies(fanIds, postContent) {
  const crisisHint = /不想活|自杀|结束生命|割腕|跳楼/.test(postContent);
  if (crisisHint) {
    return [
      {
        fanId: 'psy-edu',
        text: '我听到你现在很痛苦。请现在就联系身边可信的大人，或拨打 12355 / 12356。你值得被帮助。',
        isCrisis: true,
      },
      {
        fanId: 'gentle-listen',
        text: '我在这里陪着你。若你有危险念头，请立刻告诉老师或家长，不要一个人扛着。',
        isCrisis: true,
      },
    ];
  }

  return fanIds.slice(0, 6).map((fanId, i) => {
    const trait = getTraitById(fanId);
    const pool = REPLY_TEMPLATES[fanId] || REPLY_TEMPLATES.default;
    const text = pool[i % pool.length];
    return {
      id: `${fanId}-${Date.now()}-${i}`,
      fanId,
      traitName: trait?.name || 'AI粉丝',
      color: trait?.color || '#14b8a6',
      emoji: trait?.emoji || '🤖',
      text,
      liked: false,
    };
  });
}
