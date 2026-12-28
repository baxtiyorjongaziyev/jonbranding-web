import { expect, test } from '@playwright/test';

test.describe('touch navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('opens the drawer on the first tap and returns focus on close', async ({ page }) => {
    await page.goto('/uz');
    const toggle = page.getByRole('button', { name: 'Menyuni ochish' });
    await toggle.tap();
    const drawer = page.getByRole('dialog', { name: 'Jon.Branding' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link').first()).toBeVisible();
    await drawer.getByRole('button', { name: 'Menyuni yopish' }).tap();
    await expect(drawer).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.tap();
    await expect(drawer).toBeVisible();
  });

  test('loads the locale menu on the first tap and changes language', async ({ page }) => {
    await page.goto('/uz?from=header');
    await page.getByRole('button', { name: 'Tilni o‘zgartirish' }).tap();
    await page.getByRole('menuitem', { name: 'English' }).tap();
    await expect(page).toHaveURL(/\/en\?from=header$/);
    await expect(page.getByRole('button', { name: 'Change language' })).toBeVisible();
  });
});

test('a first keyboard activation, Escape and pointer hover work on desktop', async ({ page }) => {
  await page.goto('/uz');
  const toggle = page.getByRole('button', { name: 'Tilni o‘zgartirish' });
  await toggle.focus();
  await toggle.press('ArrowDown');
  const option = page.getByRole('menuitem', { name: 'English' });
  await expect(option).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(option).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.hover();
  await expect(option).toBeVisible();
});

test('loads the language menu on the first desktop hover', async ({ page }) => {
  await page.goto('/uz');
  await page.getByRole('button', { name: 'Tilni o‘zgartirish' }).hover();
  const option = page.getByRole('menuitem', { name: 'English' });
  await expect(option).toBeVisible();
  await option.hover();
  await option.click();
  await expect(page).toHaveURL(/\/en$/);
});
