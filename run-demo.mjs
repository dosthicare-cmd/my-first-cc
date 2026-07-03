import { chromium } from 'playwright';

const APP = 'http://localhost:5173';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

// 1. 首页 - 演示登录
await page.goto(APP, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'screenshots/01-welcome.png', fullPage: true });
console.log('✓ 01-welcome');

// 2. 点击演示登录
await page.click('button:has-text("演示登录")');
await page.waitForTimeout(500);
await page.screenshot({ path: 'screenshots/02-onboarding.png', fullPage: true });
console.log('✓ 02-onboarding');

// 3. 跳过选粉丝，用推荐组合
try {
  await page.click('button:has-text("跳过")');
} catch {
  // 可能用的是「用推荐组合」按钮
  await page.click('button, a', { timeout: 3000 }).catch(() => {});
}
await page.waitForTimeout(800);
await page.screenshot({ path: 'screenshots/03-feed.png', fullPage: true });
console.log('✓ 03-feed');

// 4. 发一条帖子
await page.click('button:has-text("脑子里在想啥"), text=脑子里在想啥');
await page.waitForTimeout(400);
// 输入内容
const textarea = page.locator('textarea');
if (await textarea.isVisible()) {
  await textarea.fill('今天数学考砸了，感觉好迷茫...但是有你们陪着真好');
} else {
  // fallback: find any input
  await page.locator('[contenteditable], input, textarea').first().fill('今天数学考砸了，感觉好迷茫...但是有你们陪着真好');
}
await page.waitForTimeout(300);

// 5. 发布
await page.click('button:has-text("发布"), button:has-text("发送")');
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/04-compose.png', fullPage: true });
console.log('✓ 04-compose');

// 6. 回到 Feed 等待 AI 回复
await page.goto(APP + '/feed', { waitUntil: 'networkidle' });
await page.waitForTimeout(2000);
await page.screenshot({ path: 'screenshots/05-feed-with-post.png', fullPage: true });
console.log('✓ 05-feed-with-post');

// 7. 再等几秒看 AI 回复陆续到达
await page.waitForTimeout(5000);
await page.screenshot({ path: 'screenshots/06-ai-replies.png', fullPage: true });
console.log('✓ 06-ai-replies');

// 8. 检查控制台错误
const errors = [];
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
await page.waitForTimeout(500);
if (errors.length > 0) {
  console.log('⚠ console errors:', errors);
} else {
  console.log('✓ No console errors');
}

await browser.close();
console.log('\n✅ Demo 完成！截图保存在 screenshots/ 目录');
