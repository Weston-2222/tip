import { test, expect } from '@playwright/test';
import { siteConfig } from '../../src/config/site';
const { evm, solana, bitcoin } = siteConfig.recipients;

test('detects browser language once and remembers manual language changes', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'zh-TW' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/zh-TW$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('我沒錢了');
  expect((await context.cookies()).find((cookie) => cookie.name === 'TIP_LOCALE')?.value).toBe(
    'zh-TW',
  );
  await context.setExtraHTTPHeaders({ 'Accept-Language': 'en-US' });
  await page.goto('/');
  await expect(page).toHaveURL(/\/zh-TW$/);
  await page.getByRole('button', { name: '語言: 繁體中文', exact: true }).click();
  await expect(page.locator('#language-options button')).toHaveCount(2);
  await expect(page.getByRole('button', { name: '繁體中文', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(/\/en$/);
  expect((await context.cookies()).find((cookie) => cookie.name === 'TIP_LOCALE')?.value).toBe(
    'en',
  );
  await context.setExtraHTTPHeaders({ 'Accept-Language': 'zh-TW' });
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await page.getByRole('button', { name: 'Language: English', exact: true }).click();
  await expect(page.getByRole('button', { name: 'English', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: '繁體中文', exact: true }).click();
  await expect(page).toHaveURL(/\/zh-TW$/);
  expect((await context.cookies()).find((cookie) => cookie.name === 'TIP_LOCALE')?.value).toBe(
    'zh-TW',
  );
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Language: English', exact: true }).click();
  await expect(page.getByRole('button', { name: 'English', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await context.close();
});

test('defaults to English when the first browser language is not Traditional Chinese', async ({
  browser,
}) => {
  for (const language of ['zh-CN', 'ja-JP', 'en-US']) {
    const context = await browser.newContext({ locale: language });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    expect((await context.cookies()).find((cookie) => cookie.name === 'TIP_LOCALE')?.value).toBe(
      'en',
    );
    await context.close();
  }
});

test('offers three address types and copies the correct address for each', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/en');
  const options = page.getByRole('group', { name: 'Choose an address type', exact: true });
  await expect(options.getByRole('button')).toHaveCount(3);
  for (const [index, name] of ['EVM', 'Solana', 'Bitcoin'].entries()) {
    await expect(options.getByRole('button').nth(index)).toHaveAccessibleName(name);
    const address = name === 'Solana' ? solana : name === 'Bitcoin' ? bitcoin : evm;
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('.address-details code')).toHaveText(address);
    await expect(
      page.getByRole('img', { name: `${name} receiving address`, exact: true }),
    ).toBeVisible();
    if (name === 'EVM') {
      for (const network of ['Ethereum', 'Base', 'Arbitrum One', 'OP Mainnet', 'Polygon PoS']) {
        await expect(page.locator('.network-note')).toContainText(network);
      }
    } else {
      await expect(page.locator('.network-note')).toContainText(name);
    }
    await page.getByRole('button', { name: 'Copy address', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Address copied!');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  }
});

test('keeps the address available when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('Clipboard unavailable');
        },
      },
    });
  });
  await page.goto('/en');
  await page.getByRole('button', { name: 'Copy address', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('copy it manually');
  await expect(page.locator('.address-details code')).toHaveText(evm);
});

test('fits a 360px screen and supports both color themes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/zh-TW');
  await page.getByRole('button', { name: 'Solana', exact: true }).click();
  await expect(page.locator('.address-details code')).toHaveText(solana);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: '切換明暗主題' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: '複製地址', exact: true })).toBeVisible();
  await expect(page.locator('input, textarea')).toHaveCount(0);
});

test('uses no wallet provider, custom API or external service', async ({ page, request }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'ethereum', {
      get() {
        throw new Error('Wallet access is not allowed');
      },
    });
    Object.defineProperty(window, 'solana', {
      get() {
        throw new Error('Wallet access is not allowed');
      },
    });
  });
  const errors: string[] = [],
    calls: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => calls.push(request.url()));
  await page.goto('/en');
  await page.getByRole('button', { name: 'Solana', exact: true }).click();
  await page.getByRole('button', { name: 'Language: English', exact: true }).click();
  await page.getByRole('button', { name: '繁體中文', exact: true }).click();
  await expect(page).toHaveURL(/\/zh-TW$/);
  expect(errors).toEqual([]);
  expect(calls.filter((url) => new URL(url).pathname.startsWith('/api/'))).toEqual([]);
  expect(calls.filter((url) => new URL(url).hostname !== 'localhost')).toEqual([]);
  for (const path of [
    '/api/config',
    '/api/locale',
    '/api/rpc/base',
    '/api/tips',
    '/api/internal/verify',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test('language choices support the keyboard and dismiss without changing the language', async ({
  page,
}) => {
  await page.goto('/en?from=profile#intro-heading');
  const trigger = page.getByRole('button', { name: 'Language: English', exact: true });
  const options = page.getByRole('group', { name: 'Language', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(options).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'English', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(options).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await trigger.click();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(options).toBeHidden();
  await expect(page).toHaveURL('/en?from=profile#intro-heading');

  await trigger.click();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Toggle color theme' })).toBeFocused();
  await expect(options).toBeHidden();

  await trigger.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '繁體中文', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/zh-TW?from=profile#intro-heading');
});

for (const locale of ['en', 'zh-TW']) {
  test(`language panel and receiving controls fit narrow screens in ${locale}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 320, height: 740 },
      hasTouch: true,
      isMobile: true,
      locale,
    });
    const page = await context.newPage();
    await page.goto(`/${locale}`);
    const addressOptions = page.getByRole('group', {
      name: locale === 'en' ? 'Choose an address type' : '選擇地址類型',
      exact: true,
    });
    await expect(addressOptions.getByRole('button')).toHaveCount(3);
    for (const [index, name] of ['EVM', 'Solana', 'Bitcoin'].entries()) {
      await expect(addressOptions.getByRole('button').nth(index)).toHaveAccessibleName(name);
    }
    await expect(page.locator('.network-note')).toContainText('Ethereum');
    const trigger = page.getByRole('button', {
      name: locale === 'en' ? 'Language: English' : '語言: 繁體中文',
      exact: true,
    });
    for (const width of [320, 360, 390, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const buttons = await addressOptions.getByRole('button').all();
      const first = await buttons[0].boundingBox();
      for (const button of buttons) {
        const box = await button.boundingBox();
        expect(box!.y).toBeCloseTo(first!.y, 0);
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(await button.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
          true,
        );
      }
      await trigger.tap();
      const panel = page.locator('#language-options');
      await expect(panel).toBeVisible();
      const box = await panel.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      for (const button of await panel.getByRole('button').all()) {
        expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      expect((await trigger.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await trigger.tap();
      await expect(panel).toBeHidden();
    }
    const copy = await page.locator('.primary-button').boundingBox();
    const qr = await page.locator('.address-qr').boundingBox();
    expect(copy!.y).toBeLessThan(qr!.y);
    await context.close();
  });
}
