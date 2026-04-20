# Task 5: 双端适配（手机/桌面）

**Files:**
- Modify: `app/flows/[flowSlug]/page.tsx`（响应式优化）
- Modify: `components/chat/ChatInterface.tsx`（响应式优化）
- Modify: `components/chat/InputBox.tsx`（响应式优化）
- Modify: `app/page.tsx`（响应式优化）
- Modify: `app/history/page.tsx`（响应式优化）
- Reference: Tailwind CSS响应式文档（https://tailwindcss.com/docs/responsive-design）

---

## 目标

优化所有页面的响应式布局，确保手机和桌面端用户体验良好。

---

## 实施步骤

### Step 1: 理解Tailwind CSS响应式断点

- [ ] **阅读Tailwind响应式文档**

Tailwind默认断点：
- `sm`: 640px（小屏幕）
- `md`: 768px（平板）
- `lg`: 1024px（桌面）
- `xl`: 1280px（大桌面）
- `2xl`: 1536px（超大桌面）

**使用方式**:
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* 手机：1列，平板：2列，桌面：3列 */}
</div>
```

---

### Step 2: 优化流程页面响应式布局

- [ ] **优化 `app/flows/[flowSlug]/page.tsx`**

```typescript
// app/flows/[flowSlug]/page.tsx
export default function FlowPage({ params }: FlowPageProps) {
  const { flowSlug } = params;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* 顶部导航栏（响应式） */}
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-lg md:text-xl font-semibold text-gray-900">
            {flowSlug === 'pension-application' ? '养老金申请流程' : '业务流程'}
          </h1>
          {/* 手机端隐藏Session ID */}
          <p className="text-sm text-gray-500 hidden md:block">
            Session ID: {sessionId}
          </p>
        </div>
      </header>

      {/* 聊天界面（响应式） */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-2 md:px-4 py-4 md:py-6">
        <ChatInterface flowSlug={flowSlug} />
      </main>

      {/* 手机端底部固定导航 */}
      <footer className="bg-white border-t px-4 py-3 md:hidden">
        <div className="flex justify-between text-sm text-gray-600">
          <Link href="/" className="hover:text-gray-900">首页</Link>
          <Link href="/history" className="hover:text-gray-900">历史</Link>
        </div>
      </footer>
    </div>
  );
}
```

**优化点**:
- 导航栏标题响应式（text-lg → md:text-xl）
- 手机端隐藏Session ID（hidden md:block）
- 内容padding响应式（px-2 → md:px-4）
- 手机端底部固定导航（md:hidden）

---

### Step 3: 优化聊天界面响应式布局

- [ ] **优化 `components/chat/ChatInterface.tsx`**

```typescript
// components/chat/ChatInterface.tsx
export function ChatInterface({ flowSlug, sessionId }: ChatInterfaceProps) {
  // ... 其他代码

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* 错误提示（响应式） */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 md:px-4 py-3 rounded-lg mb-4 flex items-start gap-2 md:gap-3">
          <AlertCircle className="h-4 md:h-5 w-4 md:w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm md:text-base">发生错误</p>
            <p className="text-xs md:text-sm">{error.message}</p>
            {/* 手机端隐藏重试按钮 */}
            <button
              onClick={() => reload()}
              className="text-xs md:text-sm text-red-800 underline hover:no-underline mt-1 hidden md:block"
            >
              重试
            </button>
          </div>
        </div>
      )}

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-2 md:px-4 py-2 md:py-4">
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          onAction={handleAction}
        />
      </div>

      {/* 输入框区域（响应式） */}
      <div className="px-2 md:px-4 py-2 md:py-4 bg-white border-t">
        <InputBox
          input={input}
          isLoading={isLoading}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
        />

        {/* 流式停止按钮（手机端隐藏） */}
        {isLoading && (
          <button
            onClick={() => stop()}
            className="mt-2 text-sm text-gray-600 hover:text-gray-900 hidden md:block"
          >
            停止生成
          </button>
        )}
      </div>
    </div>
  );
}
```

**优化点**:
- 错误提示padding响应式（px-3 → md:px-4）
- 错误提示图标大小响应式（h-4 → md:h-5）
- 手机端隐藏重试按钮（hidden md:block）
- 消息列表padding响应式（px-2 → md:px-4）
- 手机端隐藏停止生成按钮（hidden md:block）

---

### Step 4: 优化输入框响应式布局

- [ ] **优化 `components/chat/InputBox.tsx`**

```typescript
// components/chat/InputBox.tsx
export function InputBox({ input, isLoading, onInputChange, onSubmit }: InputBoxProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-3 md:p-4">
      <form onSubmit={onSubmit} className="flex gap-2 md:gap-3">
        {/* 输入框（响应式） */}
        <input
          type="text"
          value={input}
          onChange={onInputChange}
          placeholder="请输入..."
          disabled={isLoading}
          className="flex-1 border rounded-lg px-3 md:px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          aria-label="聊天输入框"
        />

        {/* 发送按钮（响应式） */}
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="flex items-center gap-1 md:gap-2 bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
          aria-label="发送消息"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {/* 手机端隐藏文字 */}
              <span className="text-sm hidden md:block">发送中</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {/* 手机端隐藏文字 */}
              <span className="text-sm hidden md:block">发送</span>
            </>
          )}
        </button>
      </form>

      {/* 提示信息（手机端隐藏） */}
      <div className="mt-2 text-xs text-gray-500 hidden md:block">
        <p>按 Enter 发送消息</p>
      </div>
    </div>
  );
}
```

**优化点**:
- 输入框padding响应式（px-3 → md:px-4）
- 手机端placeholder简化（"请输入..."）
- 发送按钮padding响应式（px-3 → md:px-4）
- 手机端隐藏按钮文字（hidden md:block）
- 手机端隐藏提示信息（hidden md:block）
- 手机端仅显示图标

---

### Step 5: 优化消息列表响应式布局

- [ ] **优化 `components/chat/MessageList.tsx`**

```typescript
// components/chat/MessageList.tsx
function MessageItem({ message, isStreaming, onAction }: MessageItemProps) {
  const textContent = extractTextFromUIMessage(message);
  const isValidContent = isValidOpenUIContent(textContent);

  // 用户消息（响应式）
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="flex items-start gap-2 md:gap-3 max-w-[85%] md:max-w-[70%]">
          <div className="bg-blue-600 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg shadow-sm">
            <p className="text-sm md:text-base">{message.content}</p>
          </div>
          {/* 手机端隐藏用户图标 */}
          <div className="shrink-0 w-7 md:w-8 h-7 md:h-8 rounded-full bg-blue-100 flex items-center justify-center hidden md:flex">
            <User className="h-4 md:h-5 w-4 md:w-5 text-blue-600" />
          </div>
        </div>
      </div>
    );
  }

  // 助手消息（响应式）
  if (message.role === 'assistant') {
    return (
      <div className="flex justify-start">
        <div className="flex items-start gap-2 md:gap-3 max-w-[95%] md:max-w-[90%]">
          {/* 助手图标（手机端缩小） */}
          <div className="shrink-0 w-7 md:w-8 h-7 md:h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Bot className="h-4 md:h-5 w-4 md:w-5 text-white" />
          </div>
          <div className="bg-white border rounded-lg shadow-sm px-4 md:px-6 py-3 md:py-4">
            {/* 流式加载指示器（响应式） */}
            {isStreaming && !textContent && (
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="h-3 md:h-4 w-3 md:w-4 animate-spin" />
                <span className="text-xs md:text-sm">正在生成界面...</span>
              </div>
            )}

            {/* OpenUI渲染 */}
            {textContent && isValidContent && (
              <Renderer
                response={textContent}
                library={openuiChatLibrary}
                isStreaming={isStreaming}
                onAction={(event) => handleRendererAction(event, (msg) => onAction(event))}
              />
            )}

            {/* 无效内容（响应式） */}
            {textContent && !isValidContent && !isStreaming && (
              <div className="text-xs md:text-sm text-gray-700 whitespace-pre-wrap">
                {textContent}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
```

**优化点**:
- 用户消息宽度响应式（max-w-[85%] → md:max-w-[70%]）
- 手机端隐藏用户图标（hidden md:flex）
- 助手图标大小响应式（w-7 → md:w-8）
- 消息padding响应式（px-4 → md:px-6）
- 加载图标大小响应式（h-3 → md:h-4）
- 文字大小响应式（text-xs → md:text-sm）

---

### Step 6: 优化首页响应式布局

- [ ] **优化 `app/page.tsx`**

```typescript
// app/page.tsx
export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航（响应式） */}
      <header className="bg-white border-b px-3 md:px-4 py-2 md:py-3 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">业务流程平台</h1>
          <p className="text-xs md:text-sm text-gray-500">AI辅助，智能流程办理</p>
        </div>
      </header>

      {/* 主内容（响应式） */}
      <main className="max-w-7xl mx-auto px-3 md:px-4 py-6 md:py-8">
        {/* 流程列表标题（响应式） */}
        <div className="mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900">可用流程</h2>
          <p className="text-xs md:text-sm text-gray-500">选择一个流程开始办理</p>
        </div>

        {/* 流程卡片网格（响应式） */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {flows.map((flow) => (
            <FlowCard key={flow.flowSlug} {...flow} />
          ))}
        </div>

        {/* 快速入口（手机端隐藏） */}
        <div className="mt-8 md:mt-12 hidden md:block">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">快速入口</h3>
          <div className="flex gap-4">
            <a href="/history" className="text-blue-600 hover:text-blue-700 hover:underline">
              查看历史记录
            </a>
            <a href="/help" className="text-blue-600 hover:text-blue-700 hover:underline">
              使用帮助
            </a>
          </div>
        </div>
      </main>

      {/* 底部（手机端简化） */}
      <footer className="bg-white border-t px-3 md:px-4 py-4 md:py-6 mt-8">
        <div className="max-w-7xl mx-auto text-center text-xs md:text-sm text-gray-500">
          <p className="hidden md:block">© 2026 业务流程平台. Powered by Next.js + OpenUI + Vercel AI SDK</p>
          {/* 手机端底部导航 */}
          <div className="md:hidden flex justify-around text-sm">
            <Link href="/" className="text-gray-600">首页</Link>
            <Link href="/history" className="text-gray-600">历史</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

**优化点**:
- 导航padding响应式（px-3 → md:px-4）
- 标题大小响应式（text-xl → md:text-2xl）
- 网格间距响应式（gap-4 → md:gap-6）
- 手机端隐藏快速入口（hidden md:block）
- 手机端底部导航简化
- 手机端隐藏版权信息

---

### Step 7: 优化历史记录页面响应式布局

- [ ] **优化 `app/history/page.tsx`**

```typescript
// app/history/page.tsx
export default async function HistoryPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航（响应式） */}
      <header className="bg-white border-b px-3 md:px-4 py-2 md:py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-3 md:gap-4">
          <Link href="/" className="text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-4 md:h-5 w-4 md:w-5" />
          </Link>
          <div>
            <h1 className="text-lg md:text-xl font-semibold text-gray-900">历史记录</h1>
            <p className="text-xs md:text-sm text-gray-500 hidden md:block">
              查看您的流程办理历史
            </p>
          </div>
        </div>
      </header>

      {/* 主内容（响应式） */}
      <main className="max-w-7xl mx-auto px-3 md:px-4 py-6 md:py-8">
        <div className="space-y-3 md:space-y-4">
          {mockHistory.length === 0 ? (
            <div className="text-center text-gray-500 py-8 md:py-12">
              <p className="text-base md:text-lg">暂无历史记录</p>
              <p className="text-sm mt-2">
                <Link href="/" className="text-blue-600 hover:underline">
                  开始一个新的流程
                </Link>
              </p>
            </div>
          ) : (
            mockHistory.map((item) => (
              <HistoryItem key={item.sessionId} {...item} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
```

**优化点**:
- 导航padding响应式（px-3 → md:px-4）
- 返回图标大小响应式（h-4 → md:h-5）
- 手机端隐藏副标题（hidden md:block）
- 列表间距响应式（space-y-3 → md:space-y-4）
- 空状态padding响应式（py-8 → md:py-12）

---

### Step 8: 优化FlowCard和HistoryItem响应式

- [ ] **优化 `components/flow/FlowCard.tsx`**

```typescript
// components/flow/FlowCard.tsx
export function FlowCard({ flowSlug, title, description, icon }: FlowCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
      <CardHeader className="p-3 md:p-6">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="shrink-0 w-8 md:w-10 h-8 md:h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
            {icon || <FileText className="h-5 md:h-6 w-5 md:w-6" />}
          </div>
          <CardTitle className="text-base md:text-lg">{title}</CardTitle>
        </div>
        <CardDescription className="mt-1 md:mt-2 text-xs md:text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent className="p-3 md:p-6 pt-0">
        <div className="text-xs md:text-sm text-gray-500">
          <p>流程节点：3-5步</p>
          <p className="hidden md:block">预计用时：5-10分钟</p>
        </div>
      </CardContent>
      <CardFooter className="p-3 md:p-6 pt-0">
        <Link href={`/flows/${flowSlug}`} className="w-full">
          <Button className="w-full text-sm md:text-base group-hover:bg-blue-700 transition-colors">
            开始流程
            <ArrowRight className="h-3 md:h-4 w-3 md:w-4 ml-1 md:ml-2" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
```

**优化点**:
- Card padding响应式（p-3 → md:p-6）
- 图标大小响应式（w-8 → md:w-10）
- 标题大小响应式（text-base → md:text-lg）
- 手机端隐藏预计用时（hidden md:block）
- 按钮文字大小响应式（text-sm → md:text-base）

---

### Step 9: 测试响应式布局

- [ ] **桌面端测试**

Chrome DevTools → Toggle device toolbar → Responsive → Width: 1280px

**验证所有页面**:
- 首页（3列网格）
- 流程页面（完整布局）
- 历史记录页面（完整布局）

- [ ] **平板端测试**

Width: 768px

**验证**:
- 首页（2列网格）
- 流程页面（中等布局）
- 历史记录页面（中等布局）

- [ ] **手机端测试**

iPhone 12 Pro (390px)

**验证**:
- 首页（1列网格）
- 流程页面（简化布局）
- 输入框（仅图标）
- 底部固定导航
- 历史记录页面（简化布局）

---

### Step 10: 性能测试

- [ ] **测试渲染性能**

Chrome DevTools → Performance → Record

**验证**:
- 首页加载时间（<1s）
- 流程页面加载时间（<1s）
- 响应式切换流畅
- 无明显卡顿

---

### Step 11: Commit

- [ ] **提交响应式优化**

```bash
git add app/ components/
git commit -m "feat: implement responsive layout for mobile and desktop devices"
```

---

## 验收标准

Task 5完成验收：
- [ ] 流程页面响应式优化完成
- [ ] 聊天界面响应式优化完成
- [ ] 输入框响应式优化完成
- [ ] 消息列表响应式优化完成
- [ ] 首页响应式优化完成
- [ ] 历史记录页面响应式优化完成
- [ ] FlowCard响应式优化完成
- [ ] HistoryItem响应式优化完成
- [ ] 桌面端测试通过
- [ ] 平板端测试通过
- [ ] 手机端测试通过
- [ ] 渲染性能良好
- [ ] Git提交成功

---

## Phase 6完成验收

所有Tasks完成后，Phase 6验收：
- [ ] 流程页面创建完成并可访问
- [ ] 聊天界面组件完成
- [ ] OpenUI Renderer正确集成
- [ ] 可以进行AI对话并获得响应
- [ ] AI生成的UI可以正确渲染
- [ ] 用户可以与渲染的UI交互
- [ ] 首页和历史记录页面完成
- [ ] 手机和桌面双端适配良好
- [ ] 所有组件测试通过
- [ ] Git提交所有更改

---

## 下一步

完成后进入 **Phase 7: Session管理实现**

---

## 更新日志

- **2026-04-20**: 创建Task 5详细文档