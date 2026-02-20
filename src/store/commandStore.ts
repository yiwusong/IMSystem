import { create } from 'zustand';
import type { Command, Category } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';
import { DEFAULT_CATEGORIES, DEFAULT_COMMANDS } from '../data/defaults';
import { generateId } from '../utils/id';

interface CommandStore {
  commands: Command[];
  categories: Category[];
  searchQuery: string;
  activeTag: string | null;
  activeCategoryId: string | null;
  showFavoritesOnly: boolean;

  initializeStore: () => void;

  addCommand: (cmd: Omit<Command, 'id' | 'createdAt' | 'updatedAt' | 'copyCount' | 'lastCopiedAt'>) => void;
  updateCommand: (id: string, updates: Partial<Command>) => void;
  deleteCommand: (id: string) => Command | undefined;
  toggleFavorite: (id: string) => void;
  recordCopy: (id: string) => void;
  restoreCommand: (cmd: Command) => void;

  addCategory: (data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  reorderCategories: (orderedIds: string[]) => void;

  setSearchQuery: (query: string) => void;
  setActiveTag: (tag: string | null) => void;
  setActiveCategoryId: (id: string | null) => void;
  setShowFavoritesOnly: (value: boolean) => void;
}

export const useCommandStore = create<CommandStore>((set, get) => ({
  commands: [],
  categories: [],
  searchQuery: '',
  activeTag: null,
  activeCategoryId: null,
  showFavoritesOnly: false,

  initializeStore: () => {
    const storedCategories = loadFromStorage<Category[]>(STORAGE_KEYS.CATEGORIES, []);
    const storedCommands = loadFromStorage<Command[]>(STORAGE_KEYS.COMMANDS, []);

    if (storedCategories.length === 0) {
      set({ categories: DEFAULT_CATEGORIES, commands: DEFAULT_COMMANDS });
      saveToStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
      saveToStorage(STORAGE_KEYS.COMMANDS, DEFAULT_COMMANDS);
    } else {
      set({ categories: storedCategories, commands: storedCommands });
    }
  },

  addCommand: (data) => {
    const now = new Date().toISOString();
    const newCmd: Command = {
      ...data,
      id: generateId(),
      copyCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ commands: [newCmd, ...state.commands] }));
  },

  updateCommand: (id, updates) => {
    set((state) => ({
      commands: state.commands.map((cmd) =>
        cmd.id === id ? { ...cmd, ...updates, updatedAt: new Date().toISOString() } : cmd
      ),
    }));
  },

  deleteCommand: (id) => {
    const deleted = get().commands.find((c) => c.id === id);
    set((state) => ({ commands: state.commands.filter((c) => c.id !== id) }));
    return deleted;
  },

  restoreCommand: (cmd) => {
    set((state) => ({ commands: [cmd, ...state.commands] }));
  },

  toggleFavorite: (id) => {
    set((state) => ({
      commands: state.commands.map((cmd) =>
        cmd.id === id ? { ...cmd, isFavorite: !cmd.isFavorite, updatedAt: new Date().toISOString() } : cmd
      ),
    }));
  },

  recordCopy: (id) => {
    set((state) => ({
      commands: state.commands.map((cmd) =>
        cmd.id === id
          ? { ...cmd, copyCount: cmd.copyCount + 1, lastCopiedAt: new Date().toISOString() }
          : cmd
      ),
    }));
  },

  addCategory: (data) => {
    const now = new Date().toISOString();
    const newCat: Category = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ categories: [...state.categories, newCat] }));
  },

  updateCategory: (id, updates) => {
    set((state) => ({
      categories: state.categories.map((cat) =>
        cat.id === id ? { ...cat, ...updates, updatedAt: new Date().toISOString() } : cat
      ),
    }));
  },

  deleteCategory: (id) => {
    const state = get();
    const cat = state.categories.find((c) => c.id === id);
    if (!cat || cat.isSystem) return;

    const otherCat = state.categories.find((c) => c.isSystem);
    if (!otherCat) return;

    set({
      categories: state.categories.filter((c) => c.id !== id),
      commands: state.commands.map((cmd) =>
        cmd.categoryId === id ? { ...cmd, categoryId: otherCat.id, updatedAt: new Date().toISOString() } : cmd
      ),
      activeCategoryId: state.activeCategoryId === id ? null : state.activeCategoryId,
    });
  },

  reorderCategories: (orderedIds) => {
    set((state) => ({
      categories: state.categories
        .map((cat) => ({ ...cat, sortOrder: orderedIds.indexOf(cat.id) }))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveTag: (tag) => set({ activeTag: tag }),
  setActiveCategoryId: (id) => set({ activeCategoryId: id }),
  setShowFavoritesOnly: (value) => set({ showFavoritesOnly: value }),
}));

useCommandStore.subscribe((state) => {
  saveToStorage(STORAGE_KEYS.COMMANDS, state.commands);
  saveToStorage(STORAGE_KEYS.CATEGORIES, state.categories);
});
