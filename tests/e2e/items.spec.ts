import { expect, test } from '@playwright/test';

test.use({ locale: 'uk-UA' });

test('finds an item by slang and shows its recipe', async ({ page }) => {
  await page.goto('/#/items');
  await page.getByRole('searchbox').fill('калаш');
  await page.getByRole('link', { name: 'Автомат (АК)' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Автомат (АК)');
  await expect(page.getByText('Верстак 3', { exact: true })).toBeVisible();
});

test('counts resources for several crafts', async ({ page }) => {
  await page.goto('/#/items/explosive.timed');
  const craft = page.locator('section', { has: page.getByRole('heading', { name: 'Крафт', exact: true }) });
  await craft.getByLabel('Скільки потрібно штук').fill('10');
  await craft.getByLabel('Розкласти до сировини').check();
  await expect(craft.getByRole('link', { name: /Сірка/ })).toContainText(/22\s000/);
  await craft.getByLabel('Скільки потрібно штук').fill('abc');
  await expect(craft.getByText('Введи ціле число від 1.')).toBeVisible();
});

test('goes from an item to a crate and back', async ({ page }) => {
  await page.goto('/#/items/rifle.ak');
  await page.getByRole('table').first().getByRole('link').first().click();
  await expect(page).toHaveURL(/#\/loot\//);
  await expect(page.getByRole('columnheader', { name: 'Предмет' })).toBeVisible();
  await expect(
    page.locator('nav a[aria-current=page]:visible', { hasText: 'Предмети' }).first(),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Автомат (АК)');
});

test('links from the old version still open the item', async ({ page }) => {
  await page.goto('/#/item/rifle.ak');
  await expect(page).toHaveURL(/#\/items\/rifle\.ak$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Автомат (АК)');
});

test('an unknown item shows a clear page', async ({ page }) => {
  await page.goto('/#/items/no.such.item');
  await expect(page.getByRole('heading', { name: 'Такої сторінки немає' })).toBeVisible();
});

test('remembers the chosen category', async ({ page }) => {
  await page.goto('/#/items');
  await page.getByRole('button', { name: 'Зброя' }).click();
  await page.getByRole('button', { name: 'Т3' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Зброя' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('link', { name: 'Автомат (АК)' })).toBeVisible();
});

test('hotkeys open the search, clear it and close an item', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  await page.goto('/#/items/rifle.ak');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Автомат (АК)');
  await page.keyboard.press('Slash');
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await page.keyboard.type('c4');
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/items$/);
});

test('arrows change an amount', async ({ page }) => {
  await page.goto('/#/items/explosive.timed');
  const amount = page.getByLabel('Скільки потрібно штук');
  await amount.press('ArrowUp');
  await expect(amount).toHaveValue('2');
  await amount.press('Shift+ArrowUp');
  await expect(amount).toHaveValue('12');
  await amount.press('ArrowDown');
  await expect(amount).toHaveValue('11');
});
