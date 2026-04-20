# Task 4: 创建首页和历史记录页面

**Files:**
- Modify: `app/page.tsx`（首页）
- Create: `app/history/page.tsx`（历史记录页面）
- Create: `components/flow/FlowCard.tsx`（流程卡片组件）
- Create: `components/flow/HistoryItem.tsx`（历史记录项组件）
- Reference: `docs/specs/workflow.md`（页面流程）

---

## 目标

创建首页（流程列表）和历史记录页面，提供流程入口和历史查看功能。

---

## 实施步骤

### Step 1: 创建流程卡片组件

- [ ] **创建组件目录**

```bash
mkdir -p components/flow
```

- [ ] **创建 `components/flow/FlowCard.tsx`**

```typescript
// components/flow/FlowCard.tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText } from 'lucide-react';
import Link from 'next/link';

interface FlowCardProps {
  flowSlug: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export function FlowCard({ flowSlug, title, description, icon }: FlowCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
            {icon || <FileText className="h-6 w-6" />}
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
        </div>
        <CardDescription className="mt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-gray-500">
          <p>流程节点：3-5步</p>
          <p>预计用时：5-10分钟</p>
        </div>
      </CardContent>
      <CardFooter>
        <Link href={`/flows/${flowSlug}`} className="w-full">
          <Button className="w-full group-hover:bg-blue-700 transition-colors">
            开始流程
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
```

**关键点**:
- 使用Shadcn UI Card组件
- 流程图标显示
- hover效果（shadow-lg）
- Link导航到流程页面
- 响应式布局

---

### Step 2: 创建首页

- [ ] **更新 `app/page.tsx`**

```typescript
// app/page.tsx
import { FlowCard } from '@/components/flow/FlowCard';
import { FileText, Users, Briefcase } from 'lucide-react';

export default function HomePage() {
  // 流程列表（暂时硬编码，Phase 7后从数据库加载）
  const flows = [
    {
      flowSlug: 'pension-application',
      title: '养老金申请',
      description: '在线申请养老金，AI辅助填写表单和材料上传',
      icon: <FileText className="h-6 w-6" />
    },
    {
      flowSlug: 'identity-verification',
      title: '身份验证',
      description: '快速身份验证流程，支持多种证件类型',
      icon: <Users className="h-6 w-6" />
    },
    {
      flowSlug: 'business-registration',
      title: '业务办理',
      description: '企业业务办理流程，AI辅助材料准备',
      icon: <Briefcase className="h-6 w-6" />
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">业务流程平台</h1>
          <p className="text-sm text-gray-500">AI辅助，智能流程办理</p>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* 流程列表标题 */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">可用流程</h2>
          <p className="text-sm text-gray-500">选择一个流程开始办理</p>
        </div>

        {/* 流程卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flows.map((flow) => (
            <FlowCard
              key={flow.flowSlug}
              flowSlug={flow.flowSlug}
              title={flow.title}
              description={flow.description}
              icon={flow.icon}
            />
          ))}
        </div>

        {/* 快速入口 */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">快速入口</h3>
          <div className="flex gap-4">
            <a
              href="/history"
              className="text-blue-600 hover:text-blue-700 hover:underline"
            >
              查看历史记录
            </a>
            <a
              href="/help"
              className="text-blue-600 hover:text-blue-700 hover:underline"
            >
              使用帮助
            </a>
          </div>
        </div>
      </main>

      {/* 底部 */}
      <footer className="bg-white border-t px-4 py-6 mt-8">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-500">
          <p>© 2026 业务流程平台. Powered by Next.js + OpenUI + Vercel AI SDK</p>
        </div>
      </footer>
    </div>
  );
}
```

**关键点**:
- 流程列表展示（网格布局）
- 响应式grid（1列/2列/3列）
- 快速入口链接
- 顶部和底部导航
- 流程卡片使用FlowCard组件

---

### Step 3: 创建历史记录项组件

- [ ] **创建 `components/flow/HistoryItem.tsx`**

```typescript
// components/flow/HistoryItem.tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Clock, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

interface HistoryItemProps {
  sessionId: string;
  flowId: string;
  flowTitle: string;
  status: 'in-progress' | 'completed' | 'abandoned';
  currentNode?: string;
  createdAt: string;
  updatedAt: string;
}

export function HistoryItem({
  sessionId,
  flowId,
  flowTitle,
  status,
  currentNode,
  createdAt,
  updatedAt
}: HistoryItemProps) {
  // 状态徽章
  const statusBadge = {
    'in-progress': { label: '进行中', variant: 'default', icon: <Clock className="h-3 w-3" /> },
    'completed': { label: '已完成', variant: 'success', icon: <CheckCircle2 className="h-3 w-3" /> },
    'abandoned': { label: '已放弃', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> }
  };

  const badgeInfo = statusBadge[status];

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{flowTitle}</CardTitle>
          <Badge variant={badgeInfo.variant as any} className="flex items-center gap-1">
            {badgeInfo.icon}
            {badgeInfo.label}
          </Badge>
        </div>
        <CardDescription className="mt-2">
          Session ID: {sessionId.substring(0, 20)}...
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-gray-600">
          {currentNode && status === 'in-progress' && (
            <p>当前节点：{currentNode}</p>
          )}
          <p>开始时间：{new Date(createdAt).toLocaleString()}</p>
          <p>更新时间：{new Date(updatedAt).toLocaleString()}</p>
        </div>

        {/* 操作按钮 */}
        <div className="mt-4 flex gap-2">
          {status === 'in-progress' && (
            <Link href={`/flows/${flowId}?sessionId=${sessionId}`} className="flex-1">
              <Button className="w-full">
                继续流程
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          )}
          {status === 'completed' && (
            <Link href={`/flows/${flowId}?sessionId=${sessionId}`} className="flex-1">
              <Button variant="outline" className="w-full">
                查看详情
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

**关键点**:
- 状态徽章（进行中/已完成/已放弃）
- 时间显示（toLocaleString）
- 继续流程按钮（Link）
- 查看详情按钮
- Session ID截取显示

---

### Step 4: 创建历史记录页面

- [ ] **创建 `app/history/page.tsx`**

```typescript
// app/history/page.tsx
import { HistoryItem } from '@/components/flow/HistoryItem';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/database';

// SSR加载历史记录（需等待Phase 2数据库集成）
export default async function HistoryPage() {
  // 模拟数据（Phase 7后从数据库加载）
  const mockHistory = [
    {
      sessionId: 'pension-application-1713549600000',
      flowId: 'pension-application',
      flowTitle: '养老金申请',
      status: 'completed',
      createdAt: '2026-04-18T10:00:00Z',
      updatedAt: '2026-04-18T10:30:00Z'
    },
    {
      sessionId: 'pension-application-1713625200000',
      flowId: 'pension-application',
      flowTitle: '养老金申请',
      status: 'in-progress',
      currentNode: 'basic-info',
      createdAt: '2026-04-19T08:00:00Z',
      updatedAt: '2026-04-19T08:15:00Z'
    },
    {
      sessionId: 'identity-verification-1713700800000',
      flowId: 'identity-verification',
      flowTitle: '身份验证',
      status: 'abandoned',
      createdAt: '2026-04-20T06:00:00Z',
      updatedAt: '2026-04-20T06:05:00Z'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Link href="/" className="text-blue-600 hover:text-blue-700">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">历史记录</h1>
            <p className="text-sm text-gray-500">查看您的流程办理历史</p>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* 历史记录列表 */}
        <div className="space-y-4">
          {mockHistory.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p className="text-lg">暂无历史记录</p>
              <p className="text-sm mt-2">
                <Link href="/" className="text-blue-600 hover:underline">
                  开始一个新的流程
                </Link>
              </p>
            </div>
          ) : (
            mockHistory.map((item) => (
              <HistoryItem
                key={item.sessionId}
                sessionId={item.sessionId}
                flowId={item.flowId}
                flowTitle={item.flowTitle}
                status={item.status}
                currentNode={item.currentNode}
                createdAt={item.createdAt}
                updatedAt={item.updatedAt}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
```

**关键点**:
- 返回首页链接（ArrowLeft图标）
- 历史记录列表
- 空状态提示
- SSR数据加载（Phase 7后实现）
- 模拟数据展示

---

### Step 5: 测试首页功能

- [ ] **访问首页**

```
http://localhost:3000
```

**验证**:
- 流程卡片正确显示
- 网格布局正确（响应式）
- 点击卡片跳转到流程页面
- 快速入口链接正常

- [ ] **测试响应式布局**

Chrome DevTools → Toggle device toolbar

**验证**:
- 手机：1列布局
- 平板：2列布局
- 桌面：3列布局

---

### Step 6: 测试历史记录页面

- [ ] **访问历史记录页面**

```
http://localhost:3000/history
```

**验证**:
- 返回首页按钮正常
- 历史记录列表显示
- 状态徽章正确（进行中/已完成/已放弃）
- 继续流程按钮正常
- 时间显示正确

- [ ] **测试继续流程**

点击"继续流程"按钮，跳转到流程页面：

```
http://localhost:3000/flows/pension-application?sessionId=pension-application-1713625200000
```

**验证**:
- URL包含sessionId参数
- 流程页面加载历史状态（Phase 7实现）

---

### Step 7: 优化样式

- [ ] **优化Card组件样式**

确保Shadcn UI Card样式统一：

```bash
# 如果Card组件不存在，添加
bunx shadcn-ui add card
bunx shadcn-ui add button
bunx shadcn-ui add badge
```

---

### Step 8: Commit

- [ ] **提交首页和历史记录页面**

```bash
git add app/page.tsx app/history/page.tsx components/flow/
git commit -m "feat: create homepage with flow list and history page with session tracking"
```

---

## 验收标准

Task 4完成验收：
- [ ] FlowCard组件创建完成
- [ ] HistoryItem组件创建完成
- [ ] 首页更新完成（流程列表）
- [ ] 历史记录页面创建完成
- [ ] 流程卡片网格布局正确
- [ ] 响应式布局良好（1/2/3列）
- [ ] 状态徽章正确显示
- [ ] 继续流程链接正确
- [ ] 查看详情链接正确
- [ ] 空状态提示显示
- [ ] 返回首页链接正常
- [ ] Git提交成功

---

## 下一步

完成后进入 **Task 5: 双端适配（手机/桌面）**

---

## 更新日志

- **2026-04-20**: 创建Task 4详细文档