import { test, expect } from '@playwright/test';

test.describe('红利领取流程 E2E测试', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to dividend application page
    await page.goto('/flows/dividend-application?contNo=test123');
  });

  test('第一个Form（InfoInputForm）显示验证', async ({ page }) => {
    // 1. Wait for page to load
    await expect(page.locator('header')).toContainText('红利领取流程');
    await expect(page.locator('header')).toContainText('保单号: test123');

    // 2. Input field should be visible
    const inputField = page.locator('input[placeholder*="领红利"]');
    await expect(inputField).toBeVisible();

    // 3. Send button should be visible
    const sendButton = page.locator('button:has-text("发送")');
    await expect(sendButton).toBeVisible();

    // 4. Type "领红利" in input field
    await inputField.fill('领红利');

    // 5. Click send button
    await sendButton.click();

    // 6. Wait for LLM response (AI processing indicator)
    await expect(page.locator('text=AI正在处理')).toBeVisible({ timeout: 5000 });

    // 7. Wait for InfoInputForm to render
    // Wait for "选择领取险种" label to appear
    await expect(page.locator('text=选择领取险种')).toBeVisible({ timeout: 10000 });

    // 8. Verify InfoInputForm components
    // Check for Label component
    await expect(page.locator('label:has-text("选择领取险种")')).toBeVisible();

    // Check for 合计领取金额 display
    await expect(page.locator('text=合计领取金额')).toBeVisible();

    // Check for 领取方式 label
    await expect(page.locator('text=领取方式')).toBeVisible();

    // Check for 确认 button
    await expect(page.locator('button:has-text("确认")')).toBeVisible();

    // 9. Verify loading indicator disappears after form renders
    await expect(page.locator('text=AI正在处理')).not.toBeVisible({ timeout: 3000 });

    // 10. Take screenshot for visual verification
    await page.screenshot({ path: 'test-results/dividend-application-infoinputform.png', fullPage: true });
  });

  test('InfoInputForm交互验证 - 险种选择', async ({ page }) => {
    // Trigger InfoInputForm
    await page.locator('input[placeholder*="领红利"]').fill('领红利');
    await page.locator('button:has-text("发送")').click();

    // Wait for InfoInputForm
    await expect(page.locator('text=选择领取险种')).toBeVisible({ timeout: 10000 });

    // Note: Actual checkbox interaction would require real LLM response
    // This test only verifies the form renders correctly
  });

  test('页面布局验证', async ({ page }) => {
    // Verify header
    await expect(page.locator('h1:has-text("红利领取流程")')).toBeVisible();

    // Verify subtitle
    await expect(page.locator('text=Dividend Application Process')).toBeVisible();

    // Verify input placeholder contains correct hint
    await expect(page.locator('input[placeholder*="领红利"]')).toBeVisible();

    // Verify send button is disabled initially (no input)
    const sendButton = page.locator('button:has-text("发送")');
    await expect(sendButton).toBeDisabled();

    // Type text and verify button becomes enabled
    await page.locator('input[placeholder*="领红利"]').fill('测试');
    await expect(sendButton).toBeEnabled();
  });
});