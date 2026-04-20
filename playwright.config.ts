// playwright.config.ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',

  // 本地测试：不重试（快速发现问题）
  retries: 0,

  // 单worker（真实AI调用，避免并发API限制）
  workers: 1,

  // Reporter：终端输出 + HTML报告
  reporter: [
    ['list'],  // 终端实时显示
    ['html']   // HTML报告（失败时可查看）
  ],

  use: {
    baseURL: 'http://localhost:3000',

    // 超时配置（适应AI响应）
    actionTimeout: 30000,        // 30秒
    navigationTimeout: 30000,

    // 失败时保存trace（用于调试）
    trace: 'on-first-retry',
  },

  // 只测试Chromium（节省时间）
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        channel: 'chrome'  // 使用系统Chrome浏览器
      }
    }
  ],

  // 自动启动dev server
  webServer: {
    command: 'bun dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,  // 复用已启动的server
    timeout: 120000
  }
})