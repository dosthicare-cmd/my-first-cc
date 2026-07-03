/** LLM 危机分类服务 */

/**
 * 调用 LLM 做风险分级
 * @param {string} content - 帖子内容
 * @returns {{ riskLevel, signalTypes, excerpt, confidence, explanation }}
 */
export async function classifyCrisisRisk(content) {
  try {
    const res = await fetch('/api/crisis-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });

    if (!res.ok) {
      return { riskLevel: 'L0', signalTypes: [], excerpt: '', confidence: 0, explanation: 'API error' };
    }

    const data = await res.json();
    return {
      riskLevel: data.risk_level || 'L0',
      signalTypes: data.signal_types || [],
      excerpt: data.excerpt || '',
      confidence: data.confidence || 0,
      explanation: data.explanation || '',
    };
  } catch (e) {
    console.warn('[crisisCheck] LLM classification failed:', e.message);
    return { riskLevel: 'L0', signalTypes: [], excerpt: '', confidence: 0, explanation: 'network error' };
  }
}
