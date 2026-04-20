// tests/pages/ChatPage.ts
import { Page, Locator } from '@playwright/test'

/**
 * ChatPage - Chat对话页面封装
 *
 * 负责封装chat界面的核心交互逻辑：
 * - 页面导航
 * - 消息发送
 * - AI响应等待
 *
 * 设计原则：
 * - 页面级POM（不包含组件级封装）
 * - 使用语义化Locator（优先getByRole/getByText/getByLabel）
 * - 智能等待AI响应（检测UI元素出现而非固定timeout）
 */
export class ChatPage {
  readonly page: Page
  readonly chatInput: Locator
  readonly sendButton: Locator

  constructor(page: Page) {
    this.page = page
    this.chatInput = page.getByPlaceholder('请输入您的回答...')
    this.sendButton = page.getByRole('button', { name: '发送' })
  }

  /**
   * 导航到流程页面
   */
  async goto() {
    await this.page.goto('/flows/pension-application')
    await this.page.waitForLoadState('networkidle')
  }

  /**
   * 发送消息并等待响应完成
   * @param message 用户消息内容
   */
  async sendMessage(message: string) {
    await this.chatInput.fill(message)
    await this.sendButton.click()

    // 等待网络idle（AI响应完成，UI渲染完成）
    await this.page.waitForLoadState('networkidle', { timeout: 60000 })
  }
}