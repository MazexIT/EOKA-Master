import { expect, test } from '@playwright/test';

const total = '[role="status"]';

test('plans a raid, changes the explosive and remembers it', async ({ page }) => {
  await page.goto('/#/raid');
  const door = page.getByRole('button', { name: /^Металеві двері/ });
  await door.click();
  await door.click();
  await expect(page.locator(total)).toContainText('3 150');

  await page.getByRole('group', { name: 'Металеві двері' }).getByRole('button', { name: /C4/ }).click();
  await expect(page.locator(total)).toContainText('4 400');

  await page.reload();
  await expect(page.locator(total)).toContainText('4 400');

  await page.getByRole('button', { name: 'Очистити' }).click();
  await expect(page.locator(total)).toHaveCount(0);
});

test('one choice applies to every target', async ({ page }) => {
  await page.goto('/#/raid');
  await page.getByRole('button', { name: /^Кам’яна стіна/ }).click();
  await page.getByRole('button', { name: /^Шафа \(TC\)/ }).click();
  await page
    .getByRole('button', { name: /^Ракета/ })
    .first()
    .click();
  // four rockets for the wall and one for the cupboard
  await expect(page.locator(total)).toContainText('7 000');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('a door can be added from its own page', async ({ page }) => {
  await page.goto('/#/items/wall.frame.garagedoor');
  await page.getByRole('button', { name: 'Додати в рейд' }).click();
  await expect(page).toHaveURL(/#\/raid$/);
  await expect(page.locator(total)).toContainText('3 750');
});

test('the right mouse button takes targets away, five at a time with Shift', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no right mouse button');
  await page.goto('/#/raid');
  const door = page.getByRole('button', { name: /^Металеві двері/ });
  await door.click({ modifiers: ['Shift'] });
  await door.click();
  await expect(door).toContainText('×6');
  await door.click({ button: 'right' });
  await expect(door).toContainText('×5');
  await door.click({ button: 'right', modifiers: ['Shift'] });
  await expect(page.locator(total)).toHaveCount(0);
  await door.click({ button: 'right' });
  await expect(page.locator(total)).toHaveCount(0);
});
