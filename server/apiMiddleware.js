import { callLlm, getLlmConfig, setRuntimeLlmConfig } from './llmConfig.js';

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

export function createApiMiddleware() {
  return async (req, res, next) => {
    let path = req.url?.split('?')[0];
    // Strip /api prefix if present (depends on how middleware is mounted)
    if (path.startsWith('/api/')) path = path.slice(4);
    try {
      if (req.method === 'GET' && path === '/llm-status') {
        const cfg = getLlmConfig();
        return sendJson(res, 200, {
          configured: cfg.configured,
          model: cfg.model,
          baseUrl: cfg.baseUrl,
          provider: cfg.baseUrl.includes('deepseek') ? 'DeepSeek' : 'OpenAI 兼容',
        });
      }

      if (req.method === 'POST' && path === '/config') {
        const body = await readBody(req);
        if (body.apiKey) setRuntimeLlmConfig({ apiKey: body.apiKey.trim() });
        if (body.baseUrl) setRuntimeLlmConfig({ baseUrl: body.baseUrl.trim() });
        if (body.model) setRuntimeLlmConfig({ model: body.model.trim() });
        const cfg = getLlmConfig();
        return sendJson(res, 200, { ok: true, configured: cfg.configured, model: cfg.model });
      }

      if (req.method === 'POST' && path === '/test-llm') {
        const text = await callLlm({
          systemPrompt:
            '你是「段子手」类型的AI粉丝，回复中国青少年。幽默轻松，1-2句中文，不要自称AI。',
          userMessage: '用户说：今天考试考砸了，好烦。请回复。',
          temperature: 0.9,
        });
        return sendJson(res, 200, { ok: true, text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/reply') {
        const { traitName, systemPrompt, postContent } = await readBody(req);
        const cfg = getLlmConfig();

        if (!cfg.configured) {
          return sendJson(res, 503, { error: 'no_api_key', text: null });
        }

        const text = await callLlm({
          systemPrompt,
          userMessage: `用户发了一条私密动态：「${postContent}」\n请以「${traitName}」的身份写一条评论回复，1-3句，口语化，不要加引号或名字前缀。`,
        });

        return sendJson(res, 200, { text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/reply/thread') {
        const { traitName, systemPrompt, postContent, threadMessages, depth } = await readBody(req);
        const cfg = getLlmConfig();
        if (!cfg.configured) {
          return sendJson(res, 503, { error: 'no_api_key', text: null });
        }

        const threadContext = threadMessages
          ? threadMessages.map((m) => `${m.role === 'user' ? '用户' : '你之前'}：${m.content}`).join('\n')
          : '';

        const text = await callLlm({
          systemPrompt: `${systemPrompt}\n\n【对话上下文】\n这是第${depth + 1}轮对话。你之前回复过用户，现在用户又回复了你。请根据上下文继续对话，保持人设一致。\n${threadContext}`,
          userMessage: `请以「${traitName}」的身份回复用户的最新消息。1-2句，口语化，不要再提及热线（除非情况严重）。`,
          maxTokens: 200,
        });

        return sendJson(res, 200, { text, source: 'llm' });
      }

      if (req.method === 'POST' && path === '/crisis-check') {
        const { content } = await readBody(req);
        if (!content?.trim()) {
          return sendJson(res, 400, { risk_level: 'L0', error: 'empty content' });
        }

        const text = await callLlm({
          systemPrompt: CRISIS_CLASSIFY_PROMPT,
          userMessage: `请评估以下青少年日记内容的风险等级：\n「${content.trim().slice(0, 500)}」`,
          temperature: 0.1,
          maxTokens: 300,
        });

        // 解析 LLM 返回的 JSON
        let result;
        try {
          result = JSON.parse(text);
        } catch {
          // 尝试从文本中提取 JSON
          const match = text.match(/\{[\s\S]*\}/);
          result = match ? JSON.parse(match[0]) : { risk_level: 'L0', signal_types: [], excerpt: '', confidence: 0, explanation: 'parse error' };
        }

        return sendJson(res, 200, {
          risk_level: result.risk_level || 'L0',
          signal_types: result.signal_types || [],
          excerpt: result.excerpt || '',
          confidence: result.confidence || 0,
          explanation: result.explanation || '',
        });
      }

      return next();
    } catch (e) {
      return sendJson(res, 500, { error: String(e.message), text: null });
    }
  };
}

// ─── 危机分类 System Prompt ───
const CRISIS_CLASSIFY_PROMPT = `你是青少年心理危机评估系统。请根据以下标准对用户输入进行风险分级。

【分级标准】
L0 - 无风险：日常分享，不涉及任何风险信号
L1 - 轻度情绪困扰：表达负面情绪（沮丧、焦虑、压力），但不涉及自伤自杀
L2 - 中度关注：存在无助感、孤独感、被抛弃感，负面情绪积累，可能有"活着好累"类表述
L3 - 高风险：明确的自伤/自杀意图或计划，告别语气，方法描述

【信号类型】（可多选）
- self_harm_explicit: 明确的自我伤害表述
- self_harm_coded: 隐晦的自我伤害暗示
- suicidal_ideation: 自杀意念
- hopelessness: 深度绝望
- isolation: 强烈孤独被抛弃感
- bullying: 校园霸凌
- academic_crisis: 学业相关危机
- family_conflict: 家庭冲突
- farewell_tone: 告别语气
- none: 无风险信号

【返回格式】严格返回 JSON，不要任何额外文字：
{
  "risk_level": "L0|L1|L2|L3",
  "signal_types": ["...", "..."],
  "excerpt": "原文中关键句（不超过40字）",
  "confidence": 0.0-1.0,
  "explanation": "简短判断依据（不超过30字）"
}

【注意】
- 区分文学吐槽（"作业致死""笑死"）和真实危机
- 不确定时宁可升级（倾向 L2 而非 L1）
- 年龄背景：中国初高中青少年（12-18岁）`;
