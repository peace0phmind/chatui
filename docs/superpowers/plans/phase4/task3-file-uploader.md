# Task 3: 创建FileUploader组件

**Files:**
- Create: `components/openui/FileUploader.tsx`（OpenUI组件定义）
- Create: `components/ui/FileUploaderComponent.tsx`（Shadcn UI渲染器）
- Create: `tests/openui/FileUploader.test.tsx`（组件测试）
- Reference: `docs/references/openui/openui-lang/defining-components.mdx`（组件定义规范）
- Reference: `docs/specs/data-model.md`（Zod Schema参考，行218-230）

---

## 目标

创建文件上传组件，使用OpenUI defineComponent定义，集成文件类型验证、大小限制和Shadcn UI渲染。

---

## 前置依赖

- [ ] Task 2完成（BasicInfoForm组件）
- [ ] Shadcn UI基础组件已安装（button、card）

---

## 实施步骤

### Step 1: 安装额外依赖

- [ ] **安装文件上传相关依赖**

```bash
bun add lucide-react  # 图标库
```

---

### Step 2: 创建FileUploaderComponent渲染器（Shadcn UI）

- [ ] **创建Shadcn UI渲染器组件**

创建 `components/ui/FileUploaderComponent.tsx`：

```typescript
'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, File, X, CheckCircle } from 'lucide-react';
import { z } from 'zod';

// Zod Schema（参考 docs/specs/data-model.md）
const FileUploadSchema = z.object({
  files: z.array(
    z.object({
      name: z.string(),
      url: z.string().url(),
      type: z.enum(['pdf', 'jpg', 'png']),
      size: z.number().max(5 * 1024 * 1024, '文件大小不能超过5MB')
    })
  ).min(1, '至少上传1个文件').max(10, '最多上传10个文件')
});

type FileUploadData = z.infer<typeof FileUploadSchema>;

interface FileUploaderComponentProps {
  files?: Array<{
    name: string;
    url: string;
    type: 'pdf' | 'jpg' | 'png';
    size: number;
  }>;
  allowedTypes?: Array<'pdf' | 'jpg' | 'png'>;
  maxSize?: number; // 单位：字节
  onSubmit?: (data: FileUploadData) => void;
}

export function FileUploaderComponent({
  files = [],
  allowedTypes = ['pdf', 'jpg', 'png'],
  maxSize = 5 * 1024 * 1024, // 5MB
  onSubmit
}: FileUploaderComponentProps) {
  const [uploadedFiles, setUploadedFiles] = useState<Array<{
    name: string;
    url: string;
    type: 'pdf' | 'jpg' | 'png';
    size: number;
  }>>(files);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    setError(null);

    // 验证文件数量
    if (uploadedFiles.length + selectedFiles.length > 10) {
      setError('最多上传10个文件');
      return;
    }

    // 处理每个文件
    const newFiles: Array<{
      name: string;
      url: string;
      type: 'pdf' | 'jpg' | 'png';
      size: number;
    }> = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      // 验证文件大小
      if (file.size > maxSize) {
        setError(`文件 "${file.name}" 大小超过限制（最大5MB）`);
        continue;
      }

      // 验证文件类型
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (!allowedTypes.includes(fileExtension as 'pdf' | 'jpg' | 'png')) {
        setError(`文件类型 "${fileExtension}" 不被允许（仅支持pdf、jpg、png）`);
        continue;
      }

      // 创建临时URL（演示用）
      const tempUrl = URL.createObjectURL(file);

      newFiles.push({
        name: file.name,
        url: tempUrl,
        type: fileExtension as 'pdf' | 'jpg' | 'png',
        size: file.size
      });
    }

    setUploadedFiles([...uploadedFiles, ...newFiles]);

    // 清空input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = [...uploadedFiles];
    newFiles.splice(index, 1);
    setUploadedFiles(newFiles);
  };

  const handleUpload = () => {
    // 验证
    const result = FileUploadSchema.safeParse({ files: uploadedFiles });

    if (!result.success) {
      setError(result.error.errors[0]?.message || '文件验证失败');
      return;
    }

    // 提交
    console.log('FileUploader submitted:', uploadedFiles);
    if (onSubmit) {
      onSubmit({ files: uploadedFiles });
    }

    alert('文件上传成功！');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>文件上传</CardTitle>
        <CardDescription>
          请上传相关材料文件（仅支持 {allowedTypes.join('、')} 格式，单个文件最大 {formatFileSize(maxSize)}）
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* 文件选择按钮 */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={allowedTypes.map(t => `.${t}`).join(',')}
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
              variant="outline"
            >
              <Upload className="w-4 h-4 mr-2" />
              选择文件
            </Button>
          </div>

          {/* 错误信息 */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* 已上传文件列表 */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">已选择的文件：</h3>
              {uploadedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                >
                  <div className="flex items-center space-x-2">
                    <File className="w-4 h-4 text-gray-600" />
                    <div>
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {file.type.toUpperCase()} - {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleRemoveFile(index)}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* 文件数量提示 */}
          <div className="text-xs text-gray-500">
            已选择 {uploadedFiles.length} 个文件（最多10个）
          </div>

          {/* 提交按钮 */}
          {uploadedFiles.length > 0 && (
            <Button
              onClick={handleUpload}
              className="w-full"
              disabled={uploadedFiles.length === 0}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              提交文件
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

**说明**：
- 支持多文件上传（最多10个）
- 文件类型限制（pdf、jpg、png）
- 文件大小限制（默认5MB）
- 文件列表展示和删除功能
- 实时验证和错误提示

---

### Step 3: 创建OpenUI组件定义

- [ ] **创建OpenUI defineComponent定义**

创建 `components/openui/FileUploader.tsx`：

```typescript
import { defineComponent } from '@openuidev/react-lang';
import { z } from 'zod';
import { FileUploaderComponent } from '@/components/ui/FileUploaderComponent';

// OpenUI组件定义
export const FileUploader = defineComponent({
  // 组件调用名称（在OpenUI Lang中使用）
  name: 'FileUploader',

  // Zod schema定义props（参考 docs/specs/data-model.md 行218-230）
  props: z.object({
    files: z.array(
      z.object({
        name: z.string(),
        url: z.string().url(),
        type: z.enum(['pdf', 'jpg', 'png']),
        size: z.number().max(5 * 1024 * 1024, '文件大小不能超过5MB')
      })
    ).min(1, '至少上传1个文件').max(10, '最多上传10个文件'),

    allowedTypes: z.array(z.enum(['pdf', 'jpg', 'png'])).optional(),
    maxSize: z.number().optional()
  }),

  // 组件描述（用于System Prompt）
  description: '文件上传组件，用于上传申请材料文件。支持pdf、jpg、png格式，单个文件最大5MB，最多上传10个文件。',

  // React渲染器
  component: ({ props, renderNode }) => {
    return (
      <FileUploaderComponent
        files={props.files}
        allowedTypes={props.allowedTypes}
        maxSize={props.maxSize}
      />
    );
  }
});
```

**关键点**：
- files字段为数组，包含name、url、type、size
- allowedTypes和maxSize为可选配置
- description详细说明文件限制规则

---

### Step 4: 验证组件导入

- [ ] **创建测试导入脚本**

创建 `tests/openui/FileUploader.test.tsx`：

```typescript
import { FileUploader } from '@/components/openui/FileUploader';
import { describe, it, expect } from 'bun:test';

describe('FileUploader OpenUI Component', () => {
  it('should be defined', () => {
    expect(FileUploader).toBeDefined();
  });

  it('should have correct name', () => {
    expect(FileUploader.name).toBe('FileUploader');
  });

  it('should have props schema', () => {
    expect(FileUploader.props).toBeDefined();
  });

  it('should have description', () => {
    expect(FileUploader.description).toContain('文件上传');
  });

  it('should validate correct data', () => {
    const validData = {
      files: [
        {
          name: '身份证.pdf',
          url: 'https://example.com/file1.pdf',
          type: 'pdf',
          size: 2 * 1024 * 1024 // 2MB
        },
        {
          name: '照片.jpg',
          url: 'https://example.com/file2.jpg',
          type: 'jpg',
          size: 1 * 1024 * 1024 // 1MB
        }
      ]
    };

    const result = FileUploader.props.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject empty files array', () => {
    const invalidData = {
      files: [] // Invalid
    };

    const result = FileUploader.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject more than 10 files', () => {
    const invalidData = {
      files: Array(11).fill({
        name: 'file.pdf',
        url: 'https://example.com/file.pdf',
        type: 'pdf',
        size: 1024
      })
    };

    const result = FileUploader.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject file larger than 5MB', () => {
    const invalidData = {
      files: [
        {
          name: 'large.pdf',
          url: 'https://example.com/large.pdf',
          type: 'pdf',
          size: 6 * 1024 * 1024 // 6MB - Invalid
        }
      ]
    };

    const result = FileUploader.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid file type', () => {
    const invalidData = {
      files: [
        {
          name: 'file.doc',
          url: 'https://example.com/file.doc',
          type: 'doc', // Invalid
          size: 1024
        }
      ]
    };

    const result = FileUploader.props.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
```

- [ ] **运行测试**

```bash
bun test tests/openui/FileUploader.test.tsx
```

Expected output:
```
✓ FileUploader OpenUI Component > should be defined
✓ FileUploader OpenUI Component > should have correct name
✓ FileUploader OpenUI Component > should have props schema
✓ FileUploader OpenUI Component > should have description
✓ FileUploader OpenUI Component > should validate correct data
✓ FileUploader OpenUI Component > should reject empty files array
✓ FileUploader OpenUI Component > should reject more than 10 files
✓ FileUploader OpenUI Component > should reject file larger than 5MB
✓ FileUploader OpenUI Component > should reject invalid file type
```

---

### Step 5: 验证React组件渲染

- [ ] **创建渲染测试**

创建 `tests/ui/FileUploaderComponent.test.tsx`：

```typescript
import { render } from '@testing-library/react';
import { FileUploaderComponent } from '@/components/ui/FileUploaderComponent';
import { describe, it, expect } from 'bun:test';

describe('FileUploaderComponent', () => {
  it('should render without errors', () => {
    const { getByText } = render(<FileUploaderComponent />);
    expect(getByText('文件上传')).toBeDefined();
    expect(getByText('选择文件')).toBeDefined();
  });

  it('should render with existing files', () => {
    const { getByText } = render(
      <FileUploaderComponent
        files={[
          {
            name: '身份证.pdf',
            url: 'https://example.com/file1.pdf',
            type: 'pdf',
            size: 2 * 1024 * 1024
          }
        ]}
      />
    );
    expect(getByText('身份证.pdf')).toBeDefined();
    expect(getByText('PDF - 2.00 MB')).toBeDefined();
  });
});
```

- [ ] **运行渲染测试**

```bash
bun test tests/ui/FileUploaderComponent.test.tsx
```

---

### Step 6: 手动验证组件（浏览器）

- [ ] **创建临时测试页面**

创建 `app/test-file-uploader/page.tsx`：

```typescript
'use client';

import { FileUploaderComponent } from '@/components/ui/FileUploaderComponent';

export default function TestFileUploaderPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">FileUploader Component Test</h1>
      <FileUploaderComponent
        onSubmit={(data) => {
          alert(`提交成功: ${JSON.stringify(data.files)}`);
        }}
      />
    </div>
  );
}
```

- [ ] **启动开发服务器**

```bash
bun dev
```

- [ ] **浏览器访问**

打开浏览器：`http://localhost:3000/test-file-uploader`

验证：
- 文件选择按钮正常工作
- 文件类型限制生效
- 文件大小限制生效
- 文件列表显示正确
- 文件删除功能正常
- 提交按钮正常工作

---

### Step 7: 清理测试文件

- [ ] **删除临时测试页面**

```bash
rm -rf app/test-file-uploader
```

保留正式测试文件：
- `tests/openui/FileUploader.test.tsx`
- `tests/ui/FileUploaderComponent.test.tsx`

---

### Step 8: Commit

- [ ] **提交FileUploader组件**

```bash
git add components/openui/FileUploader.tsx
git add components/ui/FileUploaderComponent.tsx
git add tests/openui/FileUploader.test.tsx
git add tests/ui/FileUploaderComponent.test.tsx
git commit -m "feat: create FileUploader OpenUI component with file type and size validation"
```

---

## 验收标准

Task 3完成验收：
- [ ] FileUploaderComponent渲染器创建完成（Shadcn UI）
- [ ] OpenUI defineComponent定义创建完成
- [ ] Zod Schema定义正确（参考data-model.md）
- [ ] 文件类型限制实现（pdf、jpg、png）
- [ ] 文件大小限制实现（5MB）
- [ ] 文件数量限制实现（最多10个）
- [ ] 组件测试通过（OpenUI定义验证）
- [ ] 渲染测试通过（React组件验证）
- [ ] 手动验证浏览器渲染正常
- [ ] Git提交成功

---

## 关键文件清单

**创建的文件**：
- `components/openui/FileUploader.tsx` - OpenUI组件定义
- `components/ui/FileUploaderComponent.tsx` - Shadcn UI渲染器
- `tests/openui/FileUploader.test.tsx` - OpenUI定义测试
- `tests/ui/FileUploaderComponent.test.tsx` - React渲染测试

**参考的文件**：
- `docs/references/openui/openui-lang/defining-components.mdx` - OpenUI规范
- `docs/specs/data-model.md` - Zod Schema参考

---

## 下一步

完成后进入 **Task 4: 创建OpenUI Library对象**

---

## 更新日志

- **2026-04-20**: 创建Task 3详细文档