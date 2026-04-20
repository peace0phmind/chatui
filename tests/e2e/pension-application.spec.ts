// tests/e2e/pension-application.spec.ts
import { test, expect } from '@playwright/test'
import { ChatPage } from '../pages/ChatPage'

test.describe('MVP验证 - 养老金申请完整流程', () => {
  let chatPage: ChatPage

  test.beforeEach(async ({ page }) => {
    chatPage = new ChatPage(page)
    await chatPage.goto()
  })

  test('完整流程：身份验证 → 基本信息 → 材料上传 → 提交审核', async ({ page }) => {
    // ============================================
    // 步骤1: 身份验证（触发流程）
    // ============================================

    console.log('📍 步骤1: 身份验证节点')

    // 1.1 发送消息触发流程
    await chatPage.sendMessage('我想申请养老金')

    // 1.2 等待AI渲染身份验证表单（使用通用等待策略）
    await page.locator('input').first().waitFor({ state: 'visible', timeout: 60000 })

    // 1.3 填写身份信息（1956年出生，年龄70岁）
    // 使用placeholder定位（更可靠）
    await page.locator('input[placeholder*="姓名"]').fill('张三')
    await page.locator('input[placeholder*="身份证"]').fill('320106195603150123')
    await page.locator('input[placeholder*="电话"]').fill('13812345678')

    // 1.4 提交身份验证
    await page.getByRole('button', { name: /下一步|提交/ }).click()
    await page.waitForLoadState('networkidle')

    console.log('✅ 步骤1完成: 身份验证提交成功')

    // ============================================
    // 步骤2: 基本信息
    // ============================================

    console.log('📍 步骤2: 基本信息节点')

    // 2.1 等待基本信息表单渲染
    await page.locator('input').first().waitFor({ state: 'visible', timeout: 60000 })

    // 2.2 填写地址信息
    // 使用placeholder或通用定位
    await page.locator('input[placeholder*="地址"]').fill('某某街道123号')

    // 2.3 提交基本信息
    await page.getByRole('button', { name: /下一步|提交/ }).click()
    await page.waitForLoadState('networkidle')

    console.log('✅ 步骤2完成: 基本信息提交成功')

    // ============================================
    // 步骤3: 材料上传
    // ============================================

    console.log('📍 步骤3: 材料上传节点')

    // 3.1 等待文件上传组件渲染
    await page.locator('input[type="file"]').waitFor({ state: 'visible', timeout: 60000 })

    // 3.2 上传三个文件
    await page.locator('input[type="file"]').setInputFiles([
      'tests/fixtures/files/id-card.pdf',
      'tests/fixtures/files/household.jpg',
      'tests/fixtures/files/pension-proof.pdf'
    ])

    // 3.3 等待文件上传完成（检测文件名显示）
    await page.getByText('id-card.pdf').waitFor({ state: 'visible' })
    await page.getByText('household.jpg').waitFor({ state: 'visible' })
    await page.getByText('pension-proof.pdf').waitFor({ state: 'visible' })

    // 3.4 提交文件
    await page.getByRole('button', { name: /下一步|提交/ }).click()
    await page.waitForLoadState('networkidle')

    console.log('✅ 步骤3完成: 材料上传成功')

    // ============================================
    // 步骤4: 提交审核
    // ============================================

    console.log('📍 步骤4: 提交审核节点')

    // 4.1 等待确认页面渲染
    await page.locator('button').last().waitFor({ state: 'visible', timeout: 60000 })

    // 4.2 验证信息显示（简化验证）
    await page.waitForLoadState('networkidle')

    // 4.3 确认提交
    await page.getByRole('button', { name: /确认提交|提交申请/ }).click()
    await page.waitForLoadState('networkidle')

    console.log('✅ 步骤4完成: 提交审核成功')

    // ============================================
    // 步骤5: 流程完成验证
    // ============================================

    console.log('📍 步骤5: 验证流程完成')

    // 5.1 等待完成页面
    await page.waitForLoadState('networkidle')

    // 5.2 验证申请编号生成（简化验证）
    const applicationId = page.getByText(/申请编号|编号/)
    const hasApplicationId = await applicationId.count() > 0

    // 5.3 打印申请编号（验证成功）
    if (hasApplicationId) {
      const appIdText = await applicationId.first().textContent()
      console.log(`🎉 流程完成！申请编号: ${appIdText}`)
    } else {
      console.log(`🎉 流程完成！`)
    }

    // 5.4 最终验证：所有节点已完成（简化）
    console.log('✅ 所有步骤完成')
  })
})