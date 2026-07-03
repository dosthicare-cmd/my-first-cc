import { getTraitById, getTraitPrompt } from '../data/fanTraits';
import { detectCrisis } from '../utils/replyEngine';

const FALLBACK = {
  'gentle-listen': '听起来你今天挺不容易的，我在。',
  'skeptics': '嗯…有没有可能是你想多了？也可能是真的难。',
  'cheer-bot': '不管怎样你都超棒的！！冲冲冲！！',
  'always-you': '不管怎样我都站你这边！！',
  'joker-allstar': '好家伙，地球还没炸，你先喝口水。',
  'peer-vent': '啊啊啊我懂你！这种事真的超烦！！',
  'doom-squad': '确实，我也经常这么想...算了，一起摆烂吧。',
  'default': '看到了，说得好。',
};

export async function fetchFanReply({ fanId, postContent, mood }) {
  const trait = getTraitById(fanId);
  if (!trait) return { text: FALLBACK.default, isCrisis: false, source: 'fallback' };

  const crisis = detectCrisis(postContent);
  if (crisis) {
    return {
      text: '我听到你现在很难受。请现在就告诉身边可信的大人，或拨打 12355 / 12356。你值得被帮助。',
      isCrisis: true,
      source: 'crisis',
    };
  }

  const fullContent = mood ? `${mood} ${postContent}` : postContent;

  try {
    const res = await fetch('/api/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fanId,
        traitName: trait.name,
        systemPrompt: getTraitPrompt(trait),
        postContent: fullContent,
      }),
    });

    const data = await res.json();

    if (res.ok && data.text?.trim()) {
      return { text: data.text.trim(), isCrisis: false, source: 'llm' };
    }

    if (data.error === 'no_api_key') {
      return fallbackReply(fanId, '未配置 API Key');
    }

    throw new Error(data.error || 'api fail');
  } catch (e) {
    return fallbackReply(fanId, e.message);
  }
}

function fallbackReply(fanId, reason) {
  const text = FALLBACK[fanId] || FALLBACK.default;
  return { text, isCrisis: false, source: 'fallback', reason };
}
