import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchX } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';
import CommandCard from '../CommandCard/CommandCard';
import StatsPanel from '../StatsPanel/StatsPanel';
import FilterBar from '../common/FilterBar';
import SortSelect from '../common/SortSelect';
import type { SortOption } from '../common/SortSelect';
import EmptyState from '../common/EmptyState';
import type { Command } from '../../types';

interface MainContentProps {
  onEdit: (cmd: Command) => void;
  onViewDetail: (cmd: Command) => void;
}

export default function MainContent({ onEdit, onViewDetail }: MainContentProps) {
  const { commands, categories, activeCategoryId, showFavoritesOnly, searchQuery, activeTag } = useCommandStore();
  const [sortBy, setSortBy] = useState<SortOption>('createdAt_desc');

  const filtered = commands.filter((cmd) => {
    if (showFavoritesOnly && !cmd.isFavorite) return false;
    if (activeCategoryId && cmd.categoryId !== activeCategoryId) return false;
    if (activeTag && !cmd.tags.includes(activeTag)) return false;

    if (searchQuery.trim()) {
      const keywords = searchQuery.trim().toLowerCase().split(/\s+/);
      const haystack = `${cmd.name} ${cmd.content} ${cmd.description || ''} ${cmd.tags.join(' ')}`.toLowerCase();
      if (!keywords.every((kw) => haystack.includes(kw))) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'copyCount_desc':
        return b.copyCount - a.copyCount || b.updatedAt.localeCompare(a.updatedAt);
      case 'name_asc':
        return a.name.localeCompare(b.name, 'zh-CN');
      case 'createdAt_desc':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  const activeCategory = activeCategoryId
    ? categories.find((c) => c.id === activeCategoryId)
    : null;

  const title = showFavoritesOnly
    ? '收藏的指令'
    : activeCategory
      ? `${activeCategory.icon} ${activeCategory.name}`
      : '全部指令';

  const isSearching = !!searchQuery.trim();
  const hasActiveFilters = isSearching || !!activeTag;

  return (
    <main
      className="overflow-y-auto main-desktop"
      style={{
        marginLeft: 240,
        marginTop: 64,
        height: 'calc(100vh - 64px)',
        padding: 32,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <StatsPanel />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          {isSearching ? '搜索结果' : title}
          <span className="ml-3 text-sm font-normal" style={{ color: 'var(--text-muted)' }}>
            {isSearching ? `找到 ${sorted.length} 条指令` : `${sorted.length} 条指令`}
          </span>
        </h2>
        <SortSelect value={sortBy} onChange={setSortBy} />
      </div>

      <FilterBar />

      {sorted.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={<SearchX size={64} strokeWidth={1} />}
            title="没有找到匹配的指令"
            description="试试其他关键词，或添加一条新指令"
          />
        ) : showFavoritesOnly ? (
          <EmptyState
            title="还没有收藏任何指令"
            description="点击卡片上的 ⭐ 开始收藏"
          />
        ) : (
          <EmptyState
            title="暂无指令"
            description="点击右上角「新增指令」添加第一条吧"
          />
        )
      ) : (
        <motion.div
          className="flex flex-col gap-4"
          initial="hidden"
          animate="visible"
          variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
        >
          <AnimatePresence>
            {sorted.map((cmd) => (
              <motion.div
                key={cmd.id}
                layout={sorted.length <= 50}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
                }}
                exit={{ opacity: 0, x: -80, transition: { duration: 0.25 } }}
              >
                <CommandCard
                  command={cmd}
                  onEdit={onEdit}
                  onViewDetail={onViewDetail}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </main>
  );
}
