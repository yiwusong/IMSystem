import type { Category, Command } from '../types';
import { generateId } from '../utils/id';

const now = new Date().toISOString();

const CAT_PROJECT = generateId();
const CAT_GIT = generateId();
const CAT_SERVER = generateId();
const CAT_DOCKER = generateId();
const CAT_DB = generateId();
const CAT_OTHER = generateId();

export const DEFAULT_CATEGORIES: Category[] = [
  { id: CAT_PROJECT, name: '项目启动', icon: '🚀', color: '#00d4ff', sortOrder: 1, isSystem: false, createdAt: now, updatedAt: now },
  { id: CAT_GIT,     name: 'Git 操作', icon: '🔧', color: '#a855f7', sortOrder: 2, isSystem: false, createdAt: now, updatedAt: now },
  { id: CAT_SERVER,  name: '服务器',   icon: '🖥️', color: '#00ff88', sortOrder: 3, isSystem: false, createdAt: now, updatedAt: now },
  { id: CAT_DOCKER,  name: 'Docker',   icon: '🐳', color: '#3b82f6', sortOrder: 4, isSystem: false, createdAt: now, updatedAt: now },
  { id: CAT_DB,      name: '数据库',   icon: '🗄️', color: '#f59e0b', sortOrder: 5, isSystem: false, createdAt: now, updatedAt: now },
  { id: CAT_OTHER,   name: '其他',     icon: '📁', color: '#6b7280', sortOrder: 6, isSystem: true,  createdAt: now, updatedAt: now },
];

export const DEFAULT_COMMANDS: Command[] = [
  {
    id: generateId(),
    name: '启动 OpenClaw',
    content: 'cd /Users/songge/openclaw && npm start',
    description: '本地启动 OpenClaw 前端项目',
    categoryId: CAT_PROJECT,
    tags: ['前端', '日常'],
    isFavorite: false,
    copyCount: 0,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: generateId(),
    name: '查看 Git 状态',
    content: 'git status && git log --oneline -10',
    description: '查看当前仓库状态和最近 10 条提交',
    categoryId: CAT_GIT,
    tags: ['Git'],
    isFavorite: false,
    copyCount: 0,
    createdAt: now,
    updatedAt: now,
  },
];
