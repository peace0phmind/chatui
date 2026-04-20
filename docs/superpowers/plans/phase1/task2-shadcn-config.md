# Task 2: 配置Shadcn UI和创建基础组件

> 所属Phase: [Phase 1 - 基础架构搭建](./index.md)

---

## Task信息

**Task编号**: 2
**Task名称**: 配置Shadcn UI和创建基础组件
**依赖**: [Task 1](./task1-project-init.md)
**预计时间**: 10-15分钟

---

## Files

**将创建的文件**:
- `lib/utils.ts`
- `components/ui/button.tsx`

**将修改的文件**:
- `tailwind.config.ts`

---

## Steps

- [ ] **Step 1: 创建utils.ts文件**

创建文件 `lib/utils.ts`：
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

说明：这是Shadcn UI的核心工具函数，用于合并Tailwind CSS类名

---

- [ ] **Step 2: 验证utils.ts文件存在**

运行命令：
```bash
ls -la lib/utils.ts
```

Expected output:
```
-rw-r--r--  1 user  staff  xxx lib/utils.ts
```

说明：确认utils.ts文件已创建

---

- [ ] **Step 3: 更新tailwind.config.ts配置**

修改文件 `tailwind.config.ts`，替换为以下内容：
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

说明：这是Shadcn UI要求的Tailwind配置，包含CSS变量支持

---

- [ ] **Step 4: 安装tailwindcss-animate插件**

运行命令：
```bash
bun add -d tailwindcss-animate
```

Expected output:
```
✓ Installed tailwindcss-animate
```

说明：Shadcn UI需要此插件用于动画支持

---

- [ ] **Step 5: 创建Button组件**

创建文件 `components/ui/button.tsx`：
```typescript
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

说明：这是Shadcn UI的Button组件标准实现

---

- [ ] **Step 6: 安装Radix UI Slot依赖**

运行命令：
```bash
bun add @radix-ui/react-slot
```

Expected output:
```
✓ Installed @radix-ui/react-slot
```

说明：Button组件依赖Radix UI的Slot组件

---

- [ ] **Step 7: 验证Button组件文件存在**

运行命令：
```bash
ls -la components/ui/button.tsx
```

Expected output:
```
-rw-r--r--  1 user  staff  xxx components/ui/button.tsx
```

说明：确认Button组件文件已创建

---

- [ ] **Step 8: 提交Shadcn UI配置**

运行命令：
```bash
git add lib/utils.ts components/ui/button.tsx tailwind.config.ts package.json bun.lockb
git commit -m "feat: configure Shadcn UI and create Button component"
```

Expected output:
```
[main xxx] feat: configure Shadcn UI and create Button component
```

说明：提交Shadcn UI配置更改到git

---

## Task完成验证

Task完成后，验证：
- [ ] lib/utils.ts文件存在
- [ ] components/ui/button.tsx文件存在
- [ ] tailwind.config.ts已更新
- [ ] tailwindcss-animate已安装
- [ ] @radix-ui/react-slot已安装
- [ ] git已提交更改

---

## 下一步

完成后，进入 **[Task 3: 配置全局样式和CSS变量](./task3-global-styles.md)**