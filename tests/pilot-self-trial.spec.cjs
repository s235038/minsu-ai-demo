const { test, expect } = require('@playwright/test');

test('public pilot landing makes a no-login demo discoverable and correctly scoped', async ({ page }) => {
  const response = await page.goto('/pilot.html');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: /3 分鐘看看/ })).toBeVisible();
  await expect(page.getByRole('link', { name: '立即開啟互動展示' })).toHaveAttribute('href', './');
  await expect(page.getByText('沒有連接真正的 LINE', { exact: false })).toBeVisible();
  await expect(page.getByText('每館 NT$1,500／次')).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
  const size = await page.evaluate(() => ({
    viewport: innerWidth, content: document.documentElement.scrollWidth,
  }));
  expect(size.content).toBeLessThanOrEqual(size.viewport + 1);
});

test('time-savings estimates are transparent, zero-safe and react to inputs', async ({ page }) => {
  await page.goto('/pilot.html');
  await expect(page.locator('#day-saved')).toContainText('22.5 分鐘／日');
  await page.locator('#daily').fill('0');
  await expect(page.locator('#day-saved')).toContainText('0 分鐘／日');
  await page.locator('#daily').fill('30');
  await page.locator('#manual').fill('0.5');
  await page.locator('#review').fill('1');
  await expect(page.locator('#month-saved')).toContainText('0 小時／月');
  await expect(page.getByText('不是實測成效', { exact: false })).toBeVisible();
});

test('sample question is available without an external form or API', async ({ page }) => {
  await page.goto('/pilot.html');
  await page.getByRole('button', { name: /同時問兩件事/ }).click();
  await expect(page.locator('#copy-preview')).toHaveValue('請問停車方便嗎？可以帶寵物入住嗎？');
  await expect(page.locator('#scenario-status')).toContainText(/已複製|長按並點選/);
  await page.getByRole('button', { name: '複製試用詢問文字' }).click();
  await expect(page.locator('#copy-preview')).toHaveValue(/想了解 7 天試用/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  expect(overflow).toBe(false);
});


test('lodging selection changes sample questions without storing visitor data', async ({ page }) => {
  await page.goto('/pilot.html');
  const section = page.getByRole('group', { name: '選擇旅宿類型' });
  await expect(section.getByRole('button', { name: '民宿' })).toHaveAttribute('aria-pressed', 'true');
  await section.getByRole('button', { name: '飯店' }).click();
  await expect(section.getByRole('button', { name: '飯店' })).toHaveAttribute('aria-pressed', 'true');
  await expect(section.getByRole('button', { name: '民宿' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: /行李與交通/ }).click();
  await expect(page.locator('#copy-preview')).toHaveValue(/入住前可以寄放行李嗎/);
  await section.getByRole('button', { name: '汽車旅館' }).click();
  await page.getByRole('button', { name: /休息方案詢問/ }).click();
  await expect(page.locator('#copy-preview')).toHaveValue(/現在有休息方案嗎/);
  await section.getByRole('button', { name: '民宿' }).click();
  await page.getByRole('button', { name: /同時問兩件事/ }).click();
  await expect(page.locator('#copy-preview')).toHaveValue('請問停車方便嗎？可以帶寵物入住嗎？');
});

test('premium hero remains a clearly labeled illustration and mobile CTA is usable', async ({ page }) => {
  await page.goto('/pilot.html');
  await expect(page.getByText('以上為靜態示意', { exact: false })).toBeVisible();
  await expect(page.getByText('免費試用', { exact: false })).toBeVisible();
  const hero = page.locator('.hero-grid');
  await expect(hero).toBeVisible();
  const rect = await hero.boundingBox();
  expect(rect?.width).toBeGreaterThan(250);
  const screen = await page.evaluate(() => ({
    available: innerWidth, width: document.documentElement.scrollWidth,
  }));
  expect(screen.width).toBeLessThanOrEqual(screen.available + 1);
  await expect(page.getByRole('link', { name: '立即開啟互動展示' })).toHaveAttribute('href', './');
});
