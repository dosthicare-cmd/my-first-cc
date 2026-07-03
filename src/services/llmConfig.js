const STORAGE_KEY = 'qingxin-llm-config';

export async function syncLlmConfigToServer() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getLlmStatus();
    const cfg = JSON.parse(raw);
    if (!cfg.apiKey) return getLlmStatus();
    await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cfg),
    });
    return getLlmStatus();
  } catch {
    return { configured: false };
  }
}

export function saveLlmConfigLocal(cfg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export function loadLlmConfigLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { apiKey: '', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' };
  } catch {
    return { apiKey: '', baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' };
  }
}

export async function getLlmStatus() {
  const res = await fetch('/api/llm-status');
  if (!res.ok) return { configured: false };
  return res.json();
}

export async function saveLlmConfig(cfg) {
  saveLlmConfigLocal(cfg);
  const res = await fetch('/api/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cfg),
  });
  if (!res.ok) throw new Error('保存失败');
  return res.json();
}

export async function testLlmConnection() {
  const res = await fetch('/api/test-llm', { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '连接失败');
  return data;
}
