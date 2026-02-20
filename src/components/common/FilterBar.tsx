import { X, RotateCcw } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';

export default function FilterBar() {
  const { searchQuery, activeTag, showFavoritesOnly, activeCategoryId, setSearchQuery, setActiveTag, setShowFavoritesOnly, setActiveCategoryId } = useCommandStore();

  const hasFilters = searchQuery || activeTag || showFavoritesOnly || activeCategoryId;
  if (!searchQuery && !activeTag) return null;

  const clearAll = () => {
    setSearchQuery('');
    setActiveTag(null);
    setShowFavoritesOnly(false);
    setActiveCategoryId(null);
  };

  return (
    <div
      className="flex items-center gap-2 flex-wrap px-4 py-2 mb-4"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-default)',
      }}
    >
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>筛选中：</span>

      {searchQuery && (
        <FilterChip label={`搜索: ${searchQuery}`} onRemove={() => setSearchQuery('')} />
      )}

      {activeTag && (
        <FilterChip label={`标签: ${activeTag}`} onRemove={() => setActiveTag(null)} color="var(--accent-purple)" />
      )}

      {hasFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 text-xs ml-auto"
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          title="清空全部筛选"
        >
          <RotateCcw size={12} />
          清空筛选
        </button>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove, color }: { label: string; onRemove: () => void; color?: string }) {
  return (
    <span
      className="flex items-center gap-1 text-xs px-2.5 py-1"
      style={{
        borderRadius: 'var(--radius-md)',
        backgroundColor: color ? `${color}15` : 'rgba(0, 212, 255, 0.1)',
        color: color || 'var(--accent-blue)',
      }}
    >
      {label}
      <button
        onClick={onRemove}
        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'inherit', padding: 0, display: 'flex' }}
        title="移除筛选"
      >
        <X size={12} />
      </button>
    </span>
  );
}
