# 青心日记 · 交互原型

## 运行

```bash
cd "d:\my file\软件\my first cc"
npm install
npm run dev
```

浏览器打开 http://localhost:5173

## 接大模型（二选一）

### 方式 A：App 内填写（推荐）

1. 进入 **设置 → 大模型连接**
2. 选择 **DeepSeek**，粘贴 API Key（在 https://platform.deepseek.com/api_keys 申请）
3. 点 **测试连接**，成功后再发帖

### 方式 B：`.env` 文件

1. 编辑项目根目录 `.env`：
   ```
   DEEPSEEK_API_KEY=sk-你的密钥
   ```
2. **重启** `npm run dev`

连接成功后，粉丝回复会带 **「大模型」** 紫色标签；未连接时用本地模拟文案。

## 体验要点

- 粉丝**不会立刻全部回复**，速度与是否回复因角色而异
- 选 **啦啦队 / 真爱粉** 回得快；**思考者 / 怀疑论者** 常沉默或很慢
- 配置 Key 后每个粉丝有独立人设 prompt
