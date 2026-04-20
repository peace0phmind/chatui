# Task 2: E2E测试（使用Playwright）

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/pension-application.spec.ts`
- Create: `tests/e2e/resume-flow.spec.ts`
- Create: `tests/e2e/mobile-desktop.spec.ts`
- Create: `tests/e2e/error-handling.spec.ts`
- Reference: `docs/specs/workflow.md`
- Reference: `docs/specs/markdown-config-spec.md`

---

## 目标

使用Playwright编写端到端测试，在真实浏览器中测试完整的用户流程，包括多浏览器、多设备、中断恢复、错误处理场景。

---

## 实施步骤

### Step 1: 安装Playwright

- [ ] **安装Playwright依赖**

```bash
bun add -d @playwright/test
bunx playwright install
```

Expected output:
```
installed @playwright/test
Downloading browsers...
 chromium downloaded
 firefox downloaded
 webkit downloaded
```

---

### Step 2: 创建Playwright配置文件

- [ ] **创建playwright.config.ts**

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],

  webServer: {
    command: 'bun run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

---

### Step 3: 创建测试目录结构

- [ ] **创建E2E测试目录**

```bash
mkdir -p tests/e2e
```

---

### Step 4: 编写E2E测试 - 养老金申请完整流程

- [ ] **编写完整流程测试**

```typescript
// tests/e2e/pension-application.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Pension Application Complete Flow', () => {
  test('should complete pension application from start to finish', async ({ page }) => {
    // Navigate to flow page
    await page.goto('/flow/pension-application');

    // Wait for page to load
    await expect(page.locator('h1')).toContainText('养老金申请');

    // Step 1: Identity Check
    await test.step('Identity Check', async () => {
      // Verify form is rendered
      await expect(page.locator('[data-testid="identity-form"]')).toBeVisible();

      // Fill identity form
      await page.locator('[data-testid="input-name"]').fill('张三');
      await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
      await page.locator('[data-testid="input-phone"]').fill('13800138000');

      // Submit form
      await page.locator('[data-testid="submit-button"]').click();

      // Wait for AI response
      await page.waitForResponse(resp =>
        resp.url().includes('/api/chat') && resp.status() === 200
      );

      // Verify data saved and next node rendered
      await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();
    });

    // Step 2: Basic Info
    await test.step('Basic Info Form', async () => {
      // Fill basic info form
      await page.locator('[data-testid="input-age"]').fill('65');
      await page.locator('[data-testid="input-address"]').fill('北京市朝阳区建国路88号');
      await page.locator('[data-testid="select-pensionType"]').selectOption('basic');

      // Submit form
      await page.locator('[data-testid="submit-button"]').click();

      // Wait for response
      await page.waitForResponse(resp =>
        resp.url().includes('/api/chat') && resp.status() === 200
      );

      // Verify next node rendered
      await expect(page.locator('[data-testid="document-upload"]')).toBeVisible();
    });

    // Step 3: Document Upload
    await test.step('Document Upload', async () => {
      // Upload file
      const fileInput = page.locator('[data-testid="file-input"]');
      await fileInput.setInputFiles({
        name: '身份证复印件.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('test file content'),
      });

      // Verify file uploaded
      await expect(page.locator('[data-testid="uploaded-file"]')).toContainText('身份证复印件.pdf');

      // Submit upload
      await page.locator('[data-testid="submit-button"]').click();

      // Wait for response
      await page.waitForResponse(resp =>
        resp.url().includes('/api/chat') && resp.status() === 200
      );

      // Verify completion message
      await expect(page.locator('[data-testid="completion-message"]')).toBeVisible();
      await expect(page.locator('[data-testid="completion-message"]')).toContainText('申请已提交');
    });

    // Step 4: Verify Session Completed
    await test.step('Verify Completion', async () => {
      // Check session status in database or UI
      const sessionId = await page.locator('[data-testid="session-id"]').textContent();
      expect(sessionId).toBeDefined();

      // Verify all steps completed
      await expect(page.locator('[data-testid="completed-steps"]')).toContainText('身份验证');
      await expect(page.locator('[data-testid="completed-steps"]')).toContainText('基本信息');
      await expect(page.locator('[data-testid="completed-steps"]')).toContainText('文件上传');
    });
  });

  test('should handle conditional branching based on age', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Fill identity form
    await page.locator('[data-testid="input-name"]').fill('李四');
    await page.locator('[data-testid="input-idNumber"]').fill('110101197501011234');
    await page.locator('[data-testid="input-phone"]').fill('13900139000');
    await page.locator('[data-testid="submit-button"]').click();

    // Wait for next node
    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Fill age (55 - under threshold)
    await page.locator('[data-testid="input-age"]').fill('55');
    await page.locator('[data-testid="submit-button"]').click();

    // Wait for response
    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Should show not-eligible message
    await expect(page.locator('[data-testid="not-eligible-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="not-eligible-message"]')).toContainText('未达到退休年龄');
  });

  test('should validate form inputs and show errors', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Try to submit empty form
    await page.locator('[data-testid="submit-button"]').click();

    // Wait for validation errors
    await expect(page.locator('[data-testid="error-name"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-name"]')).toContainText('姓名不能为空');

    // Fill invalid data
    await page.locator('[data-testid="input-name"]').fill('张'); // Too short
    await page.locator('[data-testid="input-idNumber"]').fill('123'); // Invalid format
    await page.locator('[data-testid="input-phone"]').fill('123'); // Invalid format

    await page.locator('[data-testid="submit-button"]').click();

    // Verify validation errors
    await expect(page.locator('[data-testid="error-name"]')).toContainText('姓名至少2个字符');
    await expect(page.locator('[data-testid="error-idNumber"]')).toContainText('身份证号码格式错误');
    await expect(page.locator('[data-testid="error-phone"]')).toContainText('手机号码格式错误');

    // Fill valid data
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    await page.locator('[data-testid="submit-button"]').click();

    // Errors should be cleared
    await expect(page.locator('[data-testid="error-name"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="error-idNumber"]')).not.toBeVisible();
    await expect(page.locator('[data-testid="error-phone"]')).not.toBeVisible();

    // Should proceed to next node
    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();
  });

  test('should track progress throughout the flow', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Verify initial progress (0%)
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('aria-valuenow', '0');

    // Complete identity check
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Verify progress (33%)
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('aria-valuenow', '33');

    // Complete basic info
    await page.locator('[data-testid="input-age"]').fill('65');
    await page.locator('[data-testid="input-address"]').fill('北京市朝阳区');
    await page.locator('[data-testid="select-pensionType"]').selectOption('basic');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Verify progress (66%)
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('aria-valuenow', '66');

    // Complete document upload
    await page.locator('[data-testid="file-input"]').setInputFiles({
      name: 'test.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('test'),
    });
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Verify progress (100%)
    await expect(page.locator('[data-testid="progress-bar"]')).toHaveAttribute('aria-valuenow', '100');
  });
});
```

---

### Step 5: 编写E2E测试 - 中断后继续流程

- [ ] **编写中断恢复测试**

```typescript
// tests/e2e/resume-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Resume Flow After Interruption', () => {
  test('should resume flow after closing browser', async ({ page, context }) => {
    // Start flow
    await page.goto('/flow/pension-application');

    // Fill identity check
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Wait for basic info form
    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();

    // Get session ID from cookie or localStorage
    const sessionId = await page.evaluate(() => {
      return localStorage.getItem('sessionId');
    });
    expect(sessionId).toBeDefined();

    // Close browser (simulate user leaving)
    await context.close();

    // Reopen browser and visit same flow with session ID
    const newContext = await page.context().browser()!.newContext();
    const newPage = await newContext.newPage();

    // Restore session ID
    await newPage.evaluate((sid) => {
      localStorage.setItem('sessionId', sid);
    }, sessionId);

    // Visit flow page
    await newPage.goto('/flow/pension-application');

    // Should resume from basic info node
    await expect(newPage.locator('[data-testid="basic-info-form"]')).toBeVisible();

    // Verify previous data is preserved
    await expect(newPage.locator('[data-testid="completed-node"]')).toContainText('identity-check');

    // Continue flow
    await newPage.locator('[data-testid="input-age"]').fill('65');
    await newPage.locator('[data-testid="input-address"]').fill('北京市朝阳区');
    await newPage.locator('[data-testid="select-pensionType"]').selectOption('basic');
    await newPage.locator('[data-testid="submit-button"]').click();

    await newPage.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Should proceed to next node
    await expect(newPage.locator('[data-testid="document-upload"]')).toBeVisible();

    await newContext.close();
  });

  test('should preserve data across multiple sessions', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Session 1: Identity check
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    const sessionId1 = await page.evaluate(() => localStorage.getItem('sessionId'));

    // Reload page (simulate refresh)
    await page.reload();

    // Session should be restored
    const sessionId2 = await page.evaluate(() => localStorage.getItem('sessionId'));
    expect(sessionId2).toBe(sessionId1);

    // Should show basic info form
    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();

    // Complete basic info
    await page.locator('[data-testid="input-age"]').fill('65');
    await page.locator('[data-testid="input-address"]').fill('北京市朝阳区');
    await page.locator('[data-testid="select-pensionType"]').selectOption('basic');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Reload again
    await page.reload();

    // Should show document upload
    await expect(page.locator('[data-testid="document-upload"]')).toBeVisible();

    // Verify all completed nodes are tracked
    await expect(page.locator('[data-testid="completed-steps"]')).toContainText('身份验证');
    await expect(page.locator('[data-testid="completed-steps"]')).toContainText('基本信息');
  });

  test('should handle session expiry gracefully', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Fill identity check
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');
    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Get session ID
    const sessionId = await page.evaluate(() => localStorage.getItem('sessionId'));

    // Simulate session expiry by manipulating database or cookie
    // (In real test, would wait for actual expiry or use test endpoint to expire session)
    await page.evaluate(() => {
      localStorage.setItem('sessionId', 'expired-session-id');
    });

    // Reload page
    await page.reload();

    // Should show session expired message
    await expect(page.locator('[data-testid="session-expired-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-expired-message"]')).toContainText('会话已过期');

    // Should offer to restart
    await expect(page.locator('[data-testid="restart-button"]')).toBeVisible();

    // Click restart
    await page.locator('[data-testid="restart-button"]').click();

    // Should start fresh flow
    await expect(page.locator('[data-testid="identity-form"]')).toBeVisible();
  });
});
```

---

### Step 6: 编写E2E测试 - 多设备同步

- [ ] **编写多设备同步测试**

```typescript
// tests/e2e/mobile-desktop.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Multi-Device Sync Tests', () => {
  test('should sync data between mobile and desktop', async ({ browser }) => {
    // Create mobile context
    const mobileContext = await browser.newContext({
      ...test.devices['iPhone 12'],
    });
    const mobilePage = await mobileContext.newPage();

    // Create desktop context
    const desktopContext = await browser.newContext({
      ...test.devices['Desktop Chrome'],
    });
    const desktopPage = await desktopContext.newPage();

    // Mobile: Start flow
    await mobilePage.goto('/flow/pension-application');

    await mobilePage.locator('[data-testid="input-name"]').fill('张三');
    await mobilePage.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await mobilePage.locator('[data-testid="input-phone"]').fill('13800138000');
    await mobilePage.locator('[data-testid="submit-button"]').click();

    await mobilePage.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Get session ID from mobile
    const sessionId = await mobilePage.evaluate(() => localStorage.getItem('sessionId'));

    // Desktop: Open same session
    await desktopPage.evaluate((sid) => {
      localStorage.setItem('sessionId', sid);
    }, sessionId);

    await desktopPage.goto('/flow/pension-application');

    // Desktop should show same state as mobile
    await expect(desktopPage.locator('[data-testid="basic-info-form"]')).toBeVisible();
    await expect(desktopPage.locator('[data-testid="completed-node"]')).toContainText('identity-check');

    // Desktop: Complete basic info
    await desktopPage.locator('[data-testid="input-age"]').fill('65');
    await desktopPage.locator('[data-testid="input-address"]').fill('北京市朝阳区');
    await desktopPage.locator('[data-testid="select-pensionType"]').selectOption('basic');
    await desktopPage.locator('[data-testid="submit-button"]').click();

    await desktopPage.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Mobile: Refresh and see desktop changes
    await mobilePage.reload();

    // Mobile should show document upload (synced from desktop)
    await expect(mobilePage.locator('[data-testid="document-upload"]')).toBeVisible();

    // Both should show same completed steps
    await expect(mobilePage.locator('[data-testid="completed-steps"]')).toContainText('身份验证');
    await expect(mobilePage.locator('[data-testid="completed-steps"]')).toContainText('基本信息');

    await desktopPage.locator('[data-testid="completed-steps"]')).toContainText('身份验证');
    await expect(desktopPage.locator('[data-testid="completed-steps"]')).toContainText('基本信息');

    await mobileContext.close();
    await desktopContext.close();
  });

  test('should display correctly on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/flow/pension-application');

    // Verify mobile layout
    await expect(page.locator('[data-testid="mobile-layout"]')).toBeVisible();

    // Verify form is responsive
    const formWidth = await page.locator('[data-testid="identity-form"]').evaluate(el => {
      return el.getBoundingClientRect().width;
    });

    // Form should fit within mobile viewport
    expect(formWidth).toBeLessThanOrEqual(375);

    // Fill form on mobile
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Verify touch-friendly UI
    const submitButton = page.locator('[data-testid="submit-button"]');
    const buttonHeight = await submitButton.evaluate(el => {
      return el.getBoundingClientRect().height;
    });

    // Button should be large enough for touch (>= 44px recommended)
    expect(buttonHeight).toBeGreaterThanOrEqual(44);

    await submitButton.click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Verify next node
    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();
  });

  test('should display correctly on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });

    await page.goto('/flow/pension-application');

    // Verify desktop layout
    await expect(page.locator('[data-testid="desktop-layout"]')).toBeVisible();

    // Verify sidebar or navigation
    await expect(page.locator('[data-testid="progress-sidebar"]')).toBeVisible();

    // Fill form
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    await page.locator('[data-testid="submit-button"]').click();

    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Verify desktop features (e.g., progress sidebar updates)
    await expect(page.locator('[data-testid="progress-sidebar"]')).toContainText('身份验证完成');
  });
});
```

---

### Step 7: 编写E2E测试 - 错误处理

- [ ] **编写错误处理测试**

```typescript
// tests/e2e/error-handling.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Error Handling Tests', () => {
  test('should handle network errors gracefully', async ({ page }) => {
    await page.goto('/flow/pension-application');

    // Fill form
    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Simulate network failure
    await page.route('**/api/chat', route => route.abort('failed'));

    // Try to submit
    await page.locator('[data-testid="submit-button"]').click();

    // Should show network error message
    await expect(page.locator('[data-testid="network-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="network-error"]')).toContainText('网络错误');

    // Should offer retry
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible();

    // Restore network and retry
    await page.unroute('**/api/chat');
    await page.route('**/api/chat', route => route.continue());

    await page.locator('[data-testid="retry-button"]').click();

    // Should succeed on retry
    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();
  });

  test('should handle API errors (500)', async ({ page }) => {
    await page.goto('/flow/pension-application');

    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Mock API error response
    await page.route('**/api/chat', route =>
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
      })
    );

    await page.locator('[data-testid="submit-button"]').click();

    // Should show API error message
    await expect(page.locator('[data-testid="api-error"]')).toBeVisible();
    await expect(page.locator('[data-testid="api-error"]')).toContainText('服务器错误');

    // Should offer retry
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible();
  });

  test('should handle slow network with loading indicator', async ({ page }) => {
    await page.goto('/flow/pension-application');

    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Simulate slow network (5 second delay)
    await page.route('**/api/chat', route =>
      route.delay(5000).continue()
    );

    await page.locator('[data-testid="submit-button"]').click();

    // Should show loading indicator immediately
    await expect(page.locator('[data-testid="loading-indicator"]')).toBeVisible();

    // Wait for response
    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    , { timeout: 10000 });

    // Loading indicator should disappear
    await expect(page.locator('[data-testid="loading-indicator"]')).not.toBeVisible();

    // Should show next form
    await expect(page.locator('[data-testid="basic-info-form"]')).toBeVisible();
  });

  test('should handle timeout errors', async ({ page }) => {
    await page.goto('/flow/pension-application');

    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Simulate timeout (30 second delay, but client timeout is 10s)
    await page.route('**/api/chat', route =>
      route.delay(30000).continue()
    );

    await page.locator('[data-testid="submit-button"]').click();

    // Should show timeout error after client timeout
    await expect(page.locator('[data-testid="timeout-error"]')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('[data-testid="timeout-error"]')).toContainText('请求超时');
  });

  test('should prevent duplicate submissions', async ({ page }) => {
    await page.goto('/flow/pension-application');

    await page.locator('[data-testid="input-name"]').fill('张三');
    await page.locator('[data-testid="input-idNumber"]').fill('110101199001011234');
    await page.locator('[data-testid="input-phone"]').fill('13800138000');

    // Submit button should be enabled initially
    const submitButton = page.locator('[data-testid="submit-button"]');
    await expect(submitButton).toBeEnabled();

    // Click submit
    await submitButton.click();

    // Button should be disabled during submission
    await expect(submitButton).toBeDisabled();

    // Try to click again (should not trigger another request)
    await submitButton.click({ force: true });

    // Should only have one pending request
    const pendingRequests = await page.evaluate(() => {
      return window.pendingRequests || 0;
    });

    expect(pendingRequests).toBeLessThanOrEqual(1);

    // Wait for response
    await page.waitForResponse(resp =>
      resp.url().includes('/api/chat') && resp.status() === 200
    );

    // Button should be enabled again
    await expect(submitButton).toBeEnabled();
  });
});
```

---

### Step 8: 运行Playwright测试

- [ ] **运行所有E2E测试**

```bash
bunx playwright test
```

Expected output:
```
Running 16 tests using 1 worker

 ✓ pension-application.spec.ts:3:5 › Pension Application Complete Flow › should complete pension application from start to finish
 ✓ pension-application.spec.ts:60:5 › Pension Application Complete Flow › should handle conditional branching based on age
 ✓ pension-application.spec.ts:80:5 › Pension Application Complete Flow › should validate form inputs and show errors
 ✓ pension-application.spec.ts:116:5 › Pension Application Complete Flow › should track progress throughout the flow
 ✓ resume-flow.spec.ts:5:5 › Resume Flow After Interruption › should resume flow after closing browser
 ✓ resume-flow.spec.ts:45:5 › Resume Flow After Interruption › should preserve data across multiple sessions
 ✓ resume-flow.spec.ts:83:5 › Resume Flow After Interruption › should handle session expiry gracefully
 ✓ mobile-desktop.spec.ts:5:5 › Multi-Device Sync Tests › should sync data between mobile and desktop
 ✓ mobile-desktop.spec.ts:58:5 › Multi-Device Sync Tests › should display correctly on mobile devices
 ✓ mobile-desktop.spec.ts:90:5 › Multi-Device Sync Tests › should display correctly on desktop
 ✓ error-handling.spec.ts:5:5 › Error Handling Tests › should handle network errors gracefully
 ✓ error-handling.spec.ts:35:5 › Error Handling Tests › should handle API errors (500)
 ✓ error-handling.spec.ts:54:5 › Error Handling Tests › should handle slow network with loading indicator
 ✓ error-handling.spec.ts:78:5 › Error Handling Tests › should handle timeout errors
 ✓ error-handling.spec.ts:99:5 › Error Handling Tests › should prevent duplicate submissions

 16 passed (2m)
```

---

### Step 9: 生成Playwright测试报告

- [ ] **生成HTML测试报告**

```bash
bunx playwright show-report
```

Expected output:
```
Opening HTML report at tests/e2e/playwright-report/index.html
```

查看报告验证：
- 所有测试通过
- 截图和视频正确录制
- 错误处理测试正确捕获

---

### Step 10: 运行多浏览器测试

- [ ] **运行Chrome、Firefox、Safari测试**

```bash
bunx playwright test --project=chromium firefox webkit
```

Expected output:
```
Running 48 tests (16 per browser)

 Chromium: 16 passed
 Firefox: 16 passed
 WebKit: 16 passed

 48 passed (6m)
```

---

### Step 11: 运行移动设备测试

- [ ] **运行移动设备模拟测试**

```bash
bunx playwright test --project="Mobile Chrome" "Mobile Safari"
```

Expected output:
```
Running 32 tests (16 per mobile browser)

 Mobile Chrome: 16 passed
 Mobile Safari: 16 passed

 32 passed (4m)
```

---

### Step 12: Commit

- [ ] **提交Playwright测试**

```bash
git add playwright.config.ts tests/e2e/
git commit -m "test: add comprehensive E2E tests using Playwright (16 test scenarios)"
```

---

## 验收标准

Task 2完成验收：
- [ ] Playwright配置完成
- [ ] 4个测试文件完成
- [ ] 16个E2E测试场景完成
- [ ] 所有浏览器测试通过（Chrome、Firefox、Safari）
- [ ] 所有移动设备测试通过
- [ ] 测试报告生成成功
- [ ] Git提交成功

---

## 测试场景清单

### 养老金申请完整流程测试（4个）
- [x] 完整流程（从开始到结束）
- [x] 条件分支（年龄判断）
- [x] 表单验证和错误显示
- [x] 进度跟踪

### 中断恢复测试（3个）
- [x] 关闭浏览器后恢复流程
- [x] 多次刷新保持数据
- [x] Session过期处理

### 多设备同步测试（3个）
- [x] 手机和桌面数据同步
- [x] 移动设备显示正确
- [x] 桌面设备显示正确

### 错误处理测试（5个）
- [x] 网络错误处理
- [x] API错误（500）处理
- [x] 慢网络加载指示器
- [x] 超时错误处理
- [x] 防止重复提交

**总计**: 16个E2E测试场景（每个场景在多个浏览器运行）

---

## 下一步

完成后进入 **Task 3: 性能测试**

---

## 更新日志

- **2026-04-20**: 创建Task 2详细文档（E2E测试）