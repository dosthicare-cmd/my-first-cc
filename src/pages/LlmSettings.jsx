import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import PhoneShell from '../components/PhoneShell';
import {
  getLlmStatus,
  loadLlmConfigLocal,
  saveLlmConfig,
  testLlmConnection,
} from '../services/llmConfig';

const PRESETS = [
  {
    id: 'deepseek',
    name: 'DeepSeek（推荐）',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
  },
  {
    id: 'qwen',
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
  },
];

export default function LlmSettings() {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => loadLlmConfigLocal());
  const [status, setStatus] = useState({ configured: false });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getLlmStatus().then(setStatus);
  }, []);

  const applyPreset = (preset) => {
    setForm((f) => ({ ...f, baseUrl: preset.baseUrl, model: preset.model }));
  };

  const save = async () => {
    setSaving(true);
    setTestResult(null);
    try {
      const result = await saveLlmConfig(form);
      setStatus({ configured: result.configured, model: result.model });
      setTestResult({ ok: true, message: '已保存并同步到服务端' });
    } catch (e) {
      setTestResult({ ok: false, message: e.message });
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      await saveLlmConfig(form);
      const data = await testLlmConnection();
      setStatus({ configured: true, model: form.model });
      setTestResult({ ok: true, message: `连接成功！示例回复：${data.text}` });
    } catch (e) {
      setTestResult({ ok: false, message: e.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <PhoneShell className="min-h-dvh bg-white pb-10">
      <AppHeader title="大模型" showBack onBack={() => navigate('/me')} />

      <div className="px-4 py-4">
        <div
          className={`rounded-2xl px-4 py-3 text-sm ${
            status.configured ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
          }`}
        >
          {status.configured
            ? `✓ 大模型已连接 · ${status.model || form.model}`
            : '未连接 · 请填写 API Key 并保存'}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-neutral-400">
          Key 保存在本机浏览器，并同步到本地开发服务器。仅用于原型演示，请勿提交到 Git。
        </p>

        <div className="mt-4 flex gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                form.baseUrl === p.baseUrl
                  ? 'bg-black text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <label className="mt-6 block">
          <span className="text-sm text-neutral-500">API Key</span>
          <input
            type="password"
            value={form.apiKey}
            onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
            placeholder="sk-..."
            className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 text-[15px] outline-none focus:border-black"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-sm text-neutral-500">API 地址</span>
          <input
            value={form.baseUrl}
            onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 text-[15px] outline-none focus:border-black"
          />
        </label>

        <label className="mt-4 block">
          <span className="text-sm text-neutral-500">模型</span>
          <input
            value={form.model}
            onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-3 text-[15px] outline-none focus:border-black"
          />
        </label>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            disabled={!form.apiKey || saving}
            onClick={save}
            className="flex-1 rounded-full bg-black py-3 text-sm font-bold text-white disabled:opacity-40"
          >
            {saving ? '保存中…' : '保存'}
          </button>
          <button
            type="button"
            disabled={!form.apiKey || testing}
            onClick={test}
            className="flex-1 rounded-full border border-neutral-300 py-3 text-sm font-semibold disabled:opacity-40"
          >
            {testing ? '测试中…' : '测试连接'}
          </button>
        </div>

        {testResult && (
          <p
            className={`mt-4 rounded-xl px-3 py-3 text-sm ${
              testResult.ok ? 'bg-neutral-50 text-neutral-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {testResult.message}
          </p>
        )}

        <p className="mt-6 text-xs text-neutral-400">
          DeepSeek 获取 Key：
          <a
            href="https://platform.deepseek.com/api_keys"
            target="_blank"
            rel="noreferrer"
            className="text-blue-500 underline"
          >
            platform.deepseek.com
          </a>
        </p>
      </div>
    </PhoneShell>
  );
}
