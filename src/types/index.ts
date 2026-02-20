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
