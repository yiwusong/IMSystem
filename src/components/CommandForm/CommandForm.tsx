import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Toggle from '../common/Toggle';
import TagInput from '../common/TagInput';
import { useCommandStore } from '../../store/commandStore';
import type { Command } from '../../types';
import toast from 'react-hot-toast';

interface CommandFormProps {
  open: boolean;
  onClose: () => void;
  editCommand?: Command | null;
}

export default function CommandForm({ open, onClose, editCommand }: CommandFormProps) {
  const { categories, addCommand, updateCommand } = useCommandStore();
  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const defaultCategoryId = categories.find((c) => c.isSystem)?.id || categories[0]?.id || '';

  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [tags, setTags] = useState<string[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (open) {
      if (editCommand) {
        setName(editCommand.name);
        setContent(editCommand.content);
        setDescription(editCommand.description || '');
        setCategoryId(editCommand.categoryId);
        setTags([...editCommand.tags]);
        setIsFavorite(editCommand.isFavorite);
      } else {
        setName('');
        setContent('');
        setDescription('');
        setCategoryId(defaultCategoryId);
        setTags([]);
        setIsFavorite(false);
      }
    }
  }, [open, editCommand, defaultCategoryId]);

  const isValid = name.trim().length > 0 && content.trim().length > 0 && categoryId;

  const handleSave = () => {
    if (!isValid) return;

    if (editCommand) {
      updateCommand(editCommand.id, {
        name: name.trim(),
        content: content.trim(),
        description: description.trim() || undefined,
        categoryId,
        tags,
        isFavorite,
      });
      toast.success('指令已更新');
    } else {
      addCommand({
        name: name.trim(),
        content: content.trim(),
        description: description.trim() || undefined,
        categoryId,
        tags,
        isFavorite,
      });
      toast.success('指令已添加');
    }
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 14px',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
  };

  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="text-lg font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>
        {editCommand ? '编辑指令' : '新增指令'}
      </h2>

      <div className="flex flex-col gap-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            指令名称 <span style={{ color: 'var(--accent-red)' }}>*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="给指令起个好记的名字..."
            maxLength={50}
            style={inputStyle}
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            指令内容 <span style={{ color: 'var(--accent-red)' }}>*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="输入你的终端指令..."
            rows={3}
            style={{ ...inputStyle, fontFamily: 'var(--font-code)', minHeight: 80, resize: 'vertical' }}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            描述备注
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="补充说明一下这条指令的用途..."
            rows={2}
            style={{ ...inputStyle, resize: 'vertical', maxHeight: 100 }}
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            分类 <span style={{ color: 'var(--accent-red)' }}>*</span>
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            title="选择分类"
            style={{ ...inputStyle, cursor: 'pointer' }}
          >
            {sortedCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            标签
          </label>
          <TagInput tags={tags} onChange={setTags} max={5} />
        </div>

        {/* Favorite */}
        <Toggle checked={isFavorite} onChange={setIsFavorite} label="收藏此指令" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-8">
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {editCommand && `创建于 ${new Date(editCommand.createdAt).toLocaleDateString('zh-CN')}`}
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium transition-colors duration-150"
            style={{
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!isValid}
            className="px-5 py-2 text-sm font-medium transition-all duration-150"
            style={{
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: isValid ? 'linear-gradient(135deg, var(--accent-blue), #0099cc)' : 'var(--bg-tertiary)',
              color: isValid ? '#fff' : 'var(--text-muted)',
              cursor: isValid ? 'pointer' : 'not-allowed',
              opacity: isValid ? 1 : 0.6,
            }}
          >
            {editCommand ? '保存修改' : '保存指令'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
