import { useState } from 'react';
import { FolderOpen, Star, Plus, Pencil, Trash2, GripVertical, Check, X } from 'lucide-react';
import ExportButton from '../ImportExport/ExportButton';
import ImportButton from '../ImportExport/ImportButton';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useCommandStore } from '../../store/commandStore';
import EmojiPicker from '../common/EmojiPicker';
import type { Category } from '../../types';
import toast from 'react-hot-toast';

export default function CategoryList() {
  const {
    categories, commands, activeCategoryId, showFavoritesOnly,
    setActiveCategoryId, setShowFavoritesOnly, addCategory, updateCategory, deleteCategory, reorderCategories,
  } = useCommandStore();

  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const favCount = commands.filter((c) => c.isFavorite).length;
  const getCount = (catId: string) => commands.filter((c) => c.categoryId === catId).length;

  const isAllActive = activeCategoryId === null && !showFavoritesOnly;
  const isFavActive = showFavoritesOnly;

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sorted.findIndex((c) => c.id === active.id);
    const newIndex = sorted.findIndex((c) => c.id === over.id);
    const reordered = [...sorted];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);
    reorderCategories(reordered.map((c) => c.id));
  };

  return (
    <aside
      className="fixed left-0 flex flex-col overflow-y-auto glass-sidebar sidebar-desktop"
      style={{
        top: 64,
        bottom: 0,
        width: 240,
        borderRight: '1px solid var(--border-default)',
      }}
    >
      {/* Quick filters */}
      <div className="p-3 flex flex-col gap-1">
        <SidebarBtn
          icon={<FolderOpen size={18} />}
          label="全部指令"
          count={commands.length}
          active={isAllActive}
          onClick={() => { setActiveCategoryId(null); setShowFavoritesOnly(false); }}
        />
        <SidebarBtn
          icon={<Star size={18} />}
          label="收藏指令"
          count={favCount}
          active={isFavActive}
          onClick={() => { setActiveCategoryId(null); setShowFavoritesOnly(true); }}
        />
      </div>

      <Divider />

      {/* Categories */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between px-3 py-1.5">
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            分类
          </span>
          <button
            onClick={() => setAddingNew(true)}
            title="新增分类"
            style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}
          >
            <Plus size={14} />
          </button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sorted.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {sorted.map((cat) =>
              editingId === cat.id ? (
                <InlineCategoryEditor
                  key={cat.id}
                  category={cat}
                  onSave={(name, icon) => {
                    updateCategory(cat.id, { name, icon });
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <SortableCategoryItem
                  key={cat.id}
                  category={cat}
                  count={getCount(cat.id)}
                  active={activeCategoryId === cat.id}
                  onClick={() => { setActiveCategoryId(cat.id); setShowFavoritesOnly(false); }}
                  onEdit={() => setEditingId(cat.id)}
                  onDelete={() => {
                    deleteCategory(cat.id);
                    toast.success(`分类「${cat.name}」已删除，指令已移至「其他」`);
                  }}
                />
              )
            )}
          </SortableContext>
        </DndContext>

        {addingNew && (
          <InlineCategoryEditor
            onSave={(name, icon) => {
              addCategory({ name, icon, color: '#00d4ff', sortOrder: categories.length, isSystem: false });
              setAddingNew(false);
              toast.success(`分类「${name}」已创建`);
            }}
            onCancel={() => setAddingNew(false)}
          />
        )}
      </div>

      <Divider />

      {/* Bottom actions */}
      <div className="p-3 flex flex-col gap-1">
        <ExportButton />
        <ImportButton />
      </div>
    </aside>
  );
}

function SortableCategoryItem({
  category, count, active, onClick, onEdit, onDelete,
}: {
  category: Category; count: number; active: boolean;
  onClick: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: category.id });
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="flex items-center group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        {...attributes}
        {...listeners}
        className="flex items-center justify-center shrink-0 touch-none"
        style={{
          border: 'none', background: 'none', cursor: 'grab',
          color: 'var(--text-muted)', padding: '0 2px',
          opacity: hovered ? 0.6 : 0,
          transition: 'opacity 0.15s',
        }}
      >
        <GripVertical size={14} />
      </button>
      <button
        onClick={onClick}
        className="flex items-center gap-3 px-2 py-2 flex-1 text-left text-sm font-medium transition-colors duration-150"
        style={{
          borderRadius: 'var(--radius-sm)',
          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
          backgroundColor: active ? 'var(--bg-tertiary)' : 'transparent',
          borderLeft: `3px solid ${active ? category.color : 'transparent'}`,
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <span className="text-lg leading-none">{category.icon}</span>
        <span className="flex-1 truncate">{category.name}</span>
        {hovered && !category.isSystem ? (
          <span className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            <MiniBtn onClick={onEdit}><Pencil size={12} /></MiniBtn>
            <MiniBtn onClick={onDelete} color="var(--accent-red)"><Trash2 size={12} /></MiniBtn>
          </span>
        ) : (
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>{count}</span>
        )}
      </button>
    </div>
  );
}

function InlineCategoryEditor({
  category, onSave, onCancel,
}: {
  category?: Category;
  onSave: (name: string, icon: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category?.name || '');
  const [icon, setIcon] = useState(category?.icon || '📁');
  const [showEmoji, setShowEmoji] = useState(false);

  return (
    <div className="p-2 flex flex-col gap-2" style={{ backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowEmoji(!showEmoji)}
          className="text-lg"
          style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
        >
          {icon}
        </button>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && name.trim()) onSave(name.trim(), icon);
            if (e.key === 'Escape') onCancel();
          }}
          placeholder="分类名称..."
          className="flex-1 text-sm outline-none"
          style={{
            backgroundColor: 'transparent', border: 'none',
            color: 'var(--text-primary)', padding: '4px 0',
          }}
        />
        <MiniBtn onClick={() => { if (name.trim()) onSave(name.trim(), icon); }}><Check size={14} /></MiniBtn>
        <MiniBtn onClick={onCancel} color="var(--accent-red)"><X size={14} /></MiniBtn>
      </div>
      {showEmoji && (
        <EmojiPicker value={icon} onChange={(e) => { setIcon(e); setShowEmoji(false); }} />
      )}
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, backgroundColor: 'var(--border-default)', margin: '0 12px' }} />;
}

function MiniBtn({ children, onClick, color }: { children: React.ReactNode; onClick: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center p-1 transition-opacity duration-100 hover:opacity-80"
      style={{
        border: 'none', background: 'none', cursor: 'pointer',
        color: color || 'var(--text-muted)',
      }}
    >
      {children}
    </button>
  );
}

function SidebarBtn({
  icon, label, count, active, onClick,
}: {
  icon: React.ReactNode; label: string; count?: number; active?: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 px-3 py-2 w-full text-left text-sm font-medium transition-colors duration-150"
      style={{
        borderRadius: 'var(--radius-sm)',
        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        backgroundColor: active ? 'var(--bg-tertiary)' : 'transparent',
        borderLeft: `3px solid ${active ? 'var(--accent-blue)' : 'transparent'}`,
        border: 'none',
        cursor: 'pointer',
      }}
    >
      <span style={{ color: active ? 'var(--accent-blue)' : 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && (
        <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>{count}</span>
      )}
    </button>
  );
}
