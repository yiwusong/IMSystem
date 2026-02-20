import { useState } from 'react';
import { Star, Copy, Check, Pencil, Trash2, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';
import { copyToClipboard } from '../../utils/clipboard';
import HighlightText from '../common/HighlightText';
import type { Command } from '../../types';
import toast from 'react-hot-toast';

interface CommandCardProps {
  command: Command;
  onEdit: (cmd: Command) => void;
  onViewDetail: (cmd: Command) => void;
}

export default function CommandCard({ command, onEdit, onViewDetail }: CommandCardProps) {
  const { categories, searchQuery, toggleFavorite, recordCopy, deleteCommand, restoreCommand, setActiveTag } = useCommandStore();
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const cat = categories.find((c) => c.id === command.categoryId);
  const lines = command.content.split('\n');
  const isMultiline = lines.length > 3;

  const handleCopy = async () => {
    const ok = await copyToClipboard(command.content);
    if (ok) {
      setCopied(true);
      recordCopy(command.id);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDelete = () => {
    const deleted = deleteCommand(command.id);
    setConfirmDelete(false);
    if (deleted) {
      toast((t) => (
        <div className="flex items-center gap-3">
          <span>已删除「{deleted.name}」</span>
          <button
            onClick={() => { restoreCommand(deleted); toast.dismiss(t.id); }}
            className="text-xs font-medium px-2 py-1"
            style={{
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--accent-blue)',
              background: 'transparent',
              color: 'var(--accent-blue)',
              cursor: 'pointer',
            }}
          >
            撤销
          </button>
        </div>
      ), { duration: 5000 });
    }
  };

  return (
    <div
      className="transition-all duration-200 group glass-card"
      style={{
        borderRadius: 'var(--radius-lg)',
        padding: 24,
      }}
      onMouseLeave={() => setConfirmDelete(false)}
    >
      {/* Row 1: Name + Category */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(command.id)}
            title={command.isFavorite ? '取消收藏' : '收藏'}
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}
          >
            <Star
              size={16}
              className={command.isFavorite ? 'star-glow' : ''}
              style={{
                color: command.isFavorite ? '#f59e0b' : 'var(--text-muted)',
                fill: command.isFavorite ? '#f59e0b' : 'none',
                transition: 'color 0.2s, fill 0.2s, filter 0.2s',
              }}
            />
          </button>
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              <HighlightText text={command.name} query={searchQuery} />
            </span>
        </div>
        {cat && (
          <span
            className="text-xs px-2 py-1"
            style={{
              borderRadius: 'var(--radius-sm)',
              backgroundColor: `${cat.color}15`,
              color: cat.color,
            }}
          >
            {cat.icon} {cat.name}
          </span>
        )}
      </div>

      {/* Code area */}
      <div
        className="text-sm relative"
        style={{
          fontFamily: 'var(--font-code)',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          color: 'var(--accent-blue)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
          maxHeight: expanded || !isMultiline ? 'none' : 72,
          overflow: 'hidden',
        }}
        title={command.content}
      >
        <HighlightText text={command.content} query={searchQuery} />
      </div>
      {isMultiline && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 mt-1.5 text-xs"
          style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? '收起' : `展开全部 ${lines.length} 行`}
        </button>
      )}

      {/* Description */}
      {command.description && (
        <p className="text-sm mt-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
          {command.description}
        </p>
      )}

      {/* Bottom: Tags + Actions */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex gap-2 flex-wrap">
          {command.tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className="text-xs px-2.5 py-1 transition-opacity duration-100 hover:opacity-80"
              style={{
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                color: 'var(--accent-purple)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {tag}
            </button>
          ))}
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-2 text-xs">
            <span style={{ color: 'var(--text-secondary)' }}>确定删除？</span>
            <button onClick={() => setConfirmDelete(false)} className="action-btn" style={{ color: 'var(--text-muted)' }}>
              取消
            </button>
            <button onClick={handleDelete} className="action-btn" style={{ color: 'var(--accent-red)' }}>
              确认
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <ActionBtn
              icon={copied ? <Check size={14} /> : <Copy size={14} />}
              label={copied ? '已复制!' : '复制'}
              color={copied ? 'var(--accent-green)' : 'var(--accent-blue)'}
              bgColor={copied ? 'rgba(0, 255, 136, 0.1)' : 'rgba(0, 212, 255, 0.08)'}
              onClick={handleCopy}
            />
            <ActionBtn
              icon={<Eye size={14} />}
              label="详情"
              color="var(--accent-blue)"
              bgColor="rgba(0, 212, 255, 0.08)"
              onClick={() => onViewDetail(command)}
            />
            <ActionBtn
              icon={<Pencil size={14} />}
              label="编辑"
              color="var(--accent-purple)"
              bgColor="rgba(168, 85, 247, 0.08)"
              onClick={() => onEdit(command)}
            />
            <ActionBtn
              icon={<Trash2 size={14} />}
              label="删除"
              color="var(--accent-red)"
              bgColor="rgba(255, 71, 87, 0.08)"
              onClick={() => setConfirmDelete(true)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function ActionBtn({
  icon,
  label,
  color,
  bgColor,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  color: string;
  bgColor: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition-all duration-150"
      style={{
        borderRadius: 'var(--radius-sm)',
        border: 'none',
        cursor: 'pointer',
        backgroundColor: bgColor,
        color,
      }}
    >
      {icon}
      {label}
    </button>
  );
}
