import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'uk-UA' });

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

const SECTIONS = ['items', 'raid', 'build', 'bases', 'monuments', 'tools', 'power', 'map', 'binds', 'info'];

test('every section opens in every language', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  for (const language of ['UA', 'EN', 'RU']) {
    await page.getByRole('button', { name: language, exact: true }).click();
    for (const section of SECTIONS) {
      await page.goto(`/#/${section}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toContainText('Facepunch');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    }
  }
  expect(errors).toEqual([]);
});

test.describe('in an English browser', () => {
  test.use({ locale: 'en-US' });

  test('the app still starts in Ukrainian', async ({ page }) => {
    await page.goto('/#/raid');
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Що ламаємо?');
  });
});

test('language changes the page language and tab title and is remembered', async ({ page }) => {
  await page.goto('/#/raid');
  await expect(page).toHaveTitle('Рейд | EOKA Master');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page).toHaveTitle('Raid | EOKA Master');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const link of ['/#/item/%', '/#/%E0%A4%A', '/#/nothing-here']) {
  test(`a damaged link still shows a page: ${link}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(link);
    await page.getByRole('link', { name: 'До предметів' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Предмети');
    expect(errors).toEqual([]);
  });
}

test('damaged saved data does not break the app and can be reset', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('eoka.language', '{broken');
  });
  await page.goto('/#/info');
  await page.reload();
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Скинути мої дані' }).click();
  await expect(page.getByRole('status')).toHaveText('Дані скинуто.');
  expect(await page.evaluate(() => localStorage.getItem('eoka.language'))).toBeNull();
});

test('phone menu opens the other sections', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the bottom bar exists only on phones');
  await page.goto('/#/items');
  await page.getByRole('button', { name: 'Ще', exact: true }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Монументи' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Монументи');
});

test('the offline file works from disk', async ({ page }) => {
  const file = resolve('dist-offline/index.html');
  test.skip(!existsSync(file), 'run "npm run build:offline" first');
  const errors = collectErrors(page);
  await page.goto(`${pathToFileURL(file).href}#/raid`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Що ламаємо?');
  expect(errors).toEqual([]);
});

test('the light theme is remembered', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Увімкнути світлу тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload({ waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Увімкнути темну тему' })).toBeVisible();
});
