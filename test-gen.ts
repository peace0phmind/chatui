import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/flows/pension-application');
  await page.getByRole('button', { name: 'Open issues overlay' }).click();
  await page.locator('nextjs-portal > div > div').first().click();
  await page.getByText('养老金申请流程Pension Application Process发送').click();
  await page.locator('div').nth(3).click();
  await page.locator('div').nth(3).click();
});