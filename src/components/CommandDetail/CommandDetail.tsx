import { useEffect, useRef, useState } from 'react';
import { Copy, Check, Pencil, Calendar, Hash, Star } from 'lucide-react';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/themes/prism-tomorrow.css';
import Modal from '../common/Modal';
import { useCommandStore } from '../../store/commandStore';
import { copyToClipboard } from '../../utils/clipboard';
import type { Command } from '../../types';

interface CommandDetailProps {
  command: Command | null;
  open: boolean;
  onClose: () => void;
  onEdit: (cmd: Command) => void;
}

export default function CommandDetail({ command, open, onClose, onEdit }: CommandDetailProps) {
  const { categories, recordCopy } = useCommandStore();
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [open, command?.content]);

  if (!command) return null;

  const cat = categories.find((c) => c.id === command.categoryId);

  const handleCopy = async () => {
    const ok = await copyToClipboard(command.content);
    if (ok) {
      setCopied(true);
      recordCopy(command.id);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleEdit = () => {
    onClose();
    setTimeout(() => onEdit(command), 200);
  };

  return (
    <Modal open={open} onClose={onClose} width={640}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Star
            size={18}
            style={{
              color: command.isFavorite ? '#f59e0b' : 'var(--text-muted)',
              fill: command.isFavorite ? '#f59e0b' : 'none',
            }}
          />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {command.name}
          </h2>
        </div>
        {cat && (
          <span
            className="text-xs px-2.5 py-1"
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

      {/* Code block */}
      <div className="relative mb-5">
        <pre
          style={{
            borderRadius: 'var(--radius-sm)',
            margin: 0,
            padding: '16px 20px',
            backgroundColor: 'var(--bg-tertiary)',
            overflow: 'auto',
            fontSize: 14,
          }}
        >
          <code ref={codeRef} className="language-bash">
            {command.content}
          </code>
        </pre>
      </div>

      {/* Description */}
      {command.description && (
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {command.description}
        </p>
      )}

      {/* Tags */}
      {command.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {command.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-2.5 py-1"
              style={{
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(168, 85, 247, 0.15)',
                color: 'var(--accent-purple)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Meta info */}
      <div
        className="flex flex-wrap gap-4 text-xs py-4 mb-5"
        style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-default)' }}
      >
        <span className="flex items-center gap-1">
          <Calendar size={12} /> 创建于 {new Date(command.createdAt).toLocaleString('zh-CN')}
        </span>
        <span className="flex items-center gap-1">
          <Calendar size={12} /> 更新于 {new Date(command.updatedAt).toLocaleString('zh-CN')}
        </span>
        <span className="flex items-center gap-1">
          <Hash size={12} /> 已复制 {command.copyCount} 次
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-all duration-150"
          style={{
            borderRadius: 'var(--radius-md)',
            border: 'none',
            cursor: 'pointer',
            background: copied ? 'rgba(0,255,136,0.15)' : 'linear-gradient(135deg, var(--accent-blue), #0099cc)',
            color: copied ? 'var(--accent-green)' : '#fff',
          }}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? '已复制!' : '复制指令'}
        </button>
        <button
          onClick={handleEdit}
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium transition-colors duration-150"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-default)',
            background: 'transparent',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
          }}
        >
          <Pencil size={16} />
          编辑
        </button>
      </div>
    </Modal>
  );
}
