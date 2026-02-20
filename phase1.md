# Phase 1 — 地基工程：项目初始化 + 基础布局 + 数据层

> **目标**: 从零搭建项目骨架，完成深色主题整体布局和数据层基础设施，跑起来能看到完整的页面框架。

---

## 1. 本阶段范围

| 模块 | 内容 |
|------|------|
| 工程初始化 | Vite + React 18 + TypeScript 项目创建，依赖安装 |
| 样式基建 | Tailwind CSS 配置，全局深色主题变量，字体引入 |
| 页面布局 | Header + Sidebar + 主内容区三栏骨架 |
| 数据模型 | TypeScript 类型定义（Command、Category、AppState） |
| 状态管理 | Zustand Store 搭建 + localStorage 持久化封装 |
| 稳定性基建 | 全局 React Error Boundary，避免白屏 |
| 一键复制 | 指令卡片复制按钮，写入剪贴板 + 视觉反馈 + 复制计数记录 |
| 默认数据 | 内置 6 个默认分类 + 2 条示例指令（首次启动灌入） |

---

## 2. 技术栈与依赖

本阶段安装的所有依赖：

```bash
# 项目创建
npm create vite@latest . -- --template react-ts

# 核心依赖
npm install zustand lucide-react

# 样式
npm install -D tailwindcss @tailwindcss/vite
```

---

## 3. 设计令牌（Design Tokens）

本阶段需落地的全局设计变量，后续阶段全部复用：

### 3.1 色彩体系

| 令牌名 | 色值 | 用途 |
|--------|------|------|
| `--bg-primary` | `#0a0a0f` | 页面主背景 |
| `--bg-secondary` | `#12121a` | 侧边栏 / 卡片背景 |
| `--bg-tertiary` | `#1a1a2e` | 输入框 / 悬浮态背景 |
| `--accent-blue` | `#00d4ff` | 主强调色（按钮、高亮、链接） |
| `--accent-purple` | `#a855f7` | 辅助强调（标签、渐变） |
| `--accent-green` | `#00ff88` | 成功态（复制成功、保存成功） |
| `--accent-red` | `#ff4757` | 危险态（删除、错误） |
| `--text-primary` | `#e2e8f0` | 主文字 |
| `--text-secondary` | `#94a3b8` | 次要文字 / 描述 |
| `--text-muted` | `#475569` | 占位符 / 禁用文字 |
| `--border-default` | `rgba(255,255,255,0.06)` | 默认边框 |
| `--border-hover` | `rgba(0,212,255,0.3)` | 悬浮态边框 |

### 3.2 字体

```css
--font-code: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
--font-body: 'Inter', -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
```

通过 Google Fonts 引入 JetBrains Mono 和 Inter。

### 3.3 圆角 & 间距

| 令牌 | 值 | 用途 |
|------|-----|------|
| `--radius-sm` | `8px` | 输入框、小按钮 |
| `--radius-md` | `12px` | 按钮、标签 |
| `--radius-lg` | `16px` | 卡片、模态框 |
| `--radius-xl` | `24px` | 大容器 |
| `--spacing-unit` | `4px` | 基础间距单元，所有间距为其倍数 |

---

## 4. 页面布局规范

### 4.1 整体结构

```
┌─────────────────────────────────────────────────┐
│  Header (h: 64px, 固定顶部)                       │
│  Logo + 标题            [搜索栏占位]    [+ 新增占位] │
├──────────┬──────────────────────────────────────┤
│ Sidebar  │  Main Content                        │
│ (w: 240px│  (flex: 1, 可滚动)                    │
│  固定左侧) │                                      │
│          │  此阶段显示空态占位:                     │
│ 全部     │  "暂无指令，点击右上角添加第一条吧"        │
│ 收藏     │                                      │
│ ──────  │                                      │
│ 分类列表  │                                      │
│ ──────  │                                      │
│ 导出/导入 │                                      │
└──────────┴──────────────────────────────────────┘
```

### 4.2 Header

- 高度 `64px`，背景 `--bg-secondary`，底部 1px 边框 `--border-default`
- 左侧：应用图标 (Lucide `Terminal`) + 标题「松哥的指令管理器」+ 版本号 `V1.0`（次要文字色）
- 中间：搜索栏占位区域（本阶段仅渲染外框，不实现搜索逻辑）
- 右侧：「+ 新增指令」按钮占位（本阶段点击无响应）

### 4.3 Sidebar

- 宽度 `240px`，背景 `--bg-secondary`，右侧 1px 边框
- 内容分三个区块，之间用分割线隔开：
  1. **快捷筛选**：「全部指令」「收藏指令」
  2. **分类列表**：渲染默认分类（图标 + 名称 + 右侧指令计数）
  3. **底部操作**：「导出数据」「导入数据」按钮占位
- 当前选中项高亮：左侧 3px `--accent-blue` 竖条 + 背景色 `--bg-tertiary`

### 4.4 Main Content

- 背景 `--bg-primary`，内边距 `32px`
- 本阶段渲染空态页面：居中显示空态图标 + 提示文字

---

## 5. 数据层规范

### 5.1 TypeScript 类型（`src/types/index.ts`）

```typescript
export interface Command {
  id: string;
  name: string;
  content: string;
  description?: string;
  categoryId: string;
  tags: string[];
  isFavorite: boolean;
  copyCount: number;
  lastCopiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  sortOrder: number;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}
```

ID 生成策略：

- 默认使用 `crypto.randomUUID()`
- 若运行环境不支持，降级为 `Date.now().toString(36) + Math.random().toString(36).slice(2, 8)`

### 5.2 Zustand Store（`src/store/commandStore.ts`）

Store 包含以下状态与方法（本阶段仅实现状态定义 + 初始化加载 + 持久化，CRUD action 放到 Phase 2）：

```typescript
interface CommandStore {
  // 状态
  commands: Command[];
  categories: Category[];
  searchQuery: string;
  activeTag: string | null;
  sortBy: 'createdAt_desc' | 'copyCount_desc' | 'name_asc';
  activeCategoryId: string | null;
  showFavoritesOnly: boolean;

  // Phase 1 实现
  initializeStore: () => void;      // 从 localStorage 加载或灌入默认数据

  // Phase 2 实现（此阶段仅定义类型占位）
  addCommand: (cmd: Omit<Command, 'id' | 'createdAt' | 'updatedAt' | 'copyCount' | 'lastCopiedAt'>) => void;
  updateCommand: (id: string, updates: Partial<Command>) => void;
  deleteCommand: (id: string) => void;
  setSearchQuery: (query: string) => void;
  setActiveTag: (tag: string | null) => void;
  setSortBy: (sortBy: 'createdAt_desc' | 'copyCount_desc' | 'name_asc') => void;
  setActiveCategoryId: (id: string | null) => void;
  setShowFavoritesOnly: (value: boolean) => void;
}
```

### 5.3 localStorage 封装（`src/utils/storage.ts`）

```typescript
const STORAGE_KEYS = {
  META: 'imsystem_meta',
  COMMANDS: 'imsystem_commands',
  CATEGORIES: 'imsystem_categories',
} as const;

const SCHEMA_VERSION = 1;

function loadFromStorage<T>(key: string, fallback: T): T;
function saveToStorage<T>(key: string, data: T): void;
function migrateIfNeeded(): void;
```

每次 Store 状态变更后自动同步写入 localStorage（通过 Zustand 的 subscribe 机制）。

存储异常处理要求：

- `saveToStorage` 必须 `try/catch`，处理容量超限或序列化错误
- 写入失败时不覆盖内存态，Toast 提示用户导出备份或清理旧数据

### 5.4 默认分类数据

首次启动（localStorage 无数据）时灌入：

| 排序 | 图标 | 名称 | 颜色 | isSystem |
|------|------|------|------|----------|
| 1 | 🚀 | 项目启动 | `#00d4ff` | `false` |
| 2 | 🔧 | Git 操作 | `#a855f7` | `false` |
| 3 | 🖥️ | 服务器 | `#00ff88` | `false` |
| 4 | 🐳 | Docker | `#3b82f6` | `false` |
| 5 | 🗄️ | 数据库 | `#f59e0b` | `false` |
| 6 | 📁 | 其他 | `#6b7280` | `true` |

说明：

- `其他` 分类为系统保留分类，不可删除、不可重命名

### 5.5 示例指令数据

首次启动灌入 2 条示例指令：

| 名称 | 内容 | 分类 | 标签 |
|------|------|------|------|
| 启动 OpenClaw | `cd /Users/songge/openclaw && npm start` | 项目启动 | `前端`, `日常` |
| 查看 Git 状态 | `git status && git log --oneline -10` | Git 操作 | `Git` |

---

## 6. 项目文件结构（Phase 1 产出）

```
project-0220-IMSystem/
├── public/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── Header.tsx          # 顶栏
│   │   │   ├── Sidebar.tsx         # 侧边栏
│   │   │   └── MainContent.tsx     # 主内容区（含空态）
│   │   └── common/
│   │       └── EmptyState.tsx      # 空态占位组件
│   ├── store/
│   │   └── commandStore.ts        # Zustand 全局状态
│   ├── types/
│   │   └── index.ts               # 类型定义
│   ├── utils/
│   │   ├── storage.ts             # localStorage 封装
│   │   ├── clipboard.ts           # 剪贴板操作封装
│   │   └── id.ts                  # UUID 生成工具
│   ├── data/
│   │   └── defaults.ts            # 默认分类 & 示例指令
│   ├── error/
│   │   └── AppErrorBoundary.tsx   # 全局错误边界
│   ├── App.tsx                    # 根组件，组装布局
│   ├── main.tsx                   # 入口
│   └── index.css                  # 全局样式 + Tailwind + CSS 变量
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

---

## 7. 验收标准

完成 Phase 1 后，应能看到：

- [ ] `npm run dev` 成功启动，浏览器打开无报错
- [ ] 深色背景全屏铺满，视觉不刺眼
- [ ] Header 固定顶部，显示应用名称和版本号
- [ ] Sidebar 固定左侧，展示 6 个默认分类（带 Emoji 图标和指令计数）
- [ ] 「全部指令」和「收藏」快捷入口可点击切换高亮
- [ ] 首次启动显示 2 条示例指令（不显示空态）
- [ ] 清空全部指令后显示空态占位
- [ ] 点击卡片右下角「复制」按钮，指令内容写入剪贴板，按钮变为绿色「已复制!」2 秒后恢复
- [ ] 复制后 copyCount 计数 +1，lastCopiedAt 时间更新
- [ ] 刷新页面后数据不丢失（localStorage 持久化生效）
- [ ] localStorage 写入异常时有错误提示且页面不崩溃
- [ ] 发生渲染异常时 Error Boundary 能接住并展示兜底页
- [ ] 浏览器控制台无报错

---

> **Phase 1 结束** → 产出一个可运行的空壳应用，所有后续功能在此骨架上叠加。
