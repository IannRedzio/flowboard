import { expect, test } from '@playwright/test';

test('carga la página inicial de FlowBoard', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('FlowBoard', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'La web está operativa.' }),
  ).toBeVisible();
});
