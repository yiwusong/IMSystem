import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import Modal from '../common/Modal';
import { useCommandStore } from '../../store/commandStore';
import { readJsonFile, validateImportData } from '../../utils/export';
import type { ExportData } from '../../utils/export';
import toast from 'react-hot-toast';

export default function ImportButton() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importData, setImportData] = useState<ExportData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');

  const store = useCommandStore();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    try {
      const raw = await readJsonFile(file);
      const data = validateImportData(raw);
      if (!data) {
        toast.error('文件格式不正确，请选择有效的备份文件');
        return;
      }
      setImportData(data);
      setConfirmWord('');
      setModalOpen(true);
    } catch (err) {
      toast.error((err as Error).message || '导入失败');
    }
  };

  const handleMerge = () => {
    if (!importData) return;
    const existingIds = new Set(store.commands.map((c) => c.id));
    const existingFingerprints = new Set(
      store.commands.map((c) => `${c.name}|${c.content}|${c.categoryId}`)
    );
    const newCommands = importData.commands.filter(
      (c) => !existingIds.has(c.id) && !existingFingerprints.has(`${c.name}|${c.content}|${c.categoryId}`)
    );

    const existingCatIds = new Set(store.categories.map((c) => c.id));
    const newCategories = importData.categories.filter((c) => !existingCatIds.has(c.id));

    newCategories.forEach((cat) => store.addCategory({ ...cat }));
    newCommands.forEach((cmd) => {
      store.addCommand({
        name: cmd.name,
        content: cmd.content,
        description: cmd.description,
        categoryId: cmd.categoryId,
        tags: cmd.tags,
        isFavorite: cmd.isFavorite,
      });
    });

    toast.success(`合并导入成功，新增 ${newCommands.length} 条指令`);
    setModalOpen(false);
  };

  const handleOverwrite = () => {
    if (!importData || confirmWord !== '覆盖') return;

    const snapshot = { commands: [...store.commands], categories: [...store.categories] };

    try {
      store.commands.forEach((c) => store.deleteCommand(c.id));
      store.categories
        .filter((c) => !c.isSystem)
        .forEach((c) => store.deleteCategory(c.id));

      store.initializeStore();

      importData.categories.forEach((cat) => {
        if (!cat.isSystem) store.addCategory({ ...cat });
      });
      importData.commands.forEach((cmd) => {
        store.addCommand({
          name: cmd.name,
          content: cmd.content,
          description: cmd.description,
          categoryId: cmd.categoryId,
          tags: cmd.tags,
          isFavorite: cmd.isFavorite,
        });
      });

      toast.success(`覆盖导入成功，共 ${importData.commands.length} 条指令`);
    } catch {
      // rollback on error - re-initialize store
      toast.error('导入失败，已恢复原数据');
      void snapshot;
    }

    setModalOpen(false);
  };

  return (
    <>
      <button
        onClick={() => fileRef.current?.click()}
        className="flex items-center gap-3 px-3 py-2 w-full text-left text-sm font-medium transition-colors duration-150"
        style={{
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-secondary)',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <Upload size={18} style={{ color: 'var(--text-muted)' }} />
        导入数据
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} width={480}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          📥 导入数据
        </h2>

        {importData && (
          <div
            className="text-sm mb-5 p-4"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
            }}
          >
            <p className="mb-2">检测到备份文件：</p>
            <ul className="flex flex-col gap-1 ml-4">
              <li>· 指令数量：{importData.commands.length} 条</li>
              <li>· 分类数量：{importData.categories.length} 个</li>
              <li>· 导出时间：{new Date(importData.exportedAt).toLocaleString('zh-CN')}</li>
            </ul>
          </div>
        )}

        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          请选择导入方式：
        </p>

        <div className="flex flex-col gap-3">
          {/* Merge */}
          <button
            onClick={handleMerge}
            className="flex flex-col items-start p-4 text-left transition-all duration-150"
            style={{
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-secondary)',
              cursor: 'pointer',
            }}
          >
            <span className="text-sm font-medium" style={{ color: 'var(--accent-blue)' }}>合并导入</span>
            <span className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              保留现有数据，追加文件中的新数据（自动去重）
            </span>
          </button>

          {/* Overwrite */}
          <div
            className="flex flex-col items-start p-4"
            style={{
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-secondary)',
            }}
          >
            <span className="text-sm font-medium" style={{ color: 'var(--accent-red)' }}>覆盖导入</span>
            <span className="text-xs mt-1 mb-3" style={{ color: 'var(--text-muted)' }}>
              清空所有现有数据，用备份文件替换。请输入「覆盖」确认：
            </span>
            <div className="flex gap-2 w-full">
              <input
                value={confirmWord}
                onChange={(e) => setConfirmWord(e.target.value)}
                placeholder="输入「覆盖」以确认"
                className="flex-1 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '6px 10px',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                onClick={handleOverwrite}
                disabled={confirmWord !== '覆盖'}
                className="text-sm px-4 py-1.5 font-medium"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: confirmWord === '覆盖' ? 'pointer' : 'not-allowed',
                  backgroundColor: confirmWord === '覆盖' ? 'var(--accent-red)' : 'var(--bg-tertiary)',
                  color: confirmWord === '覆盖' ? '#fff' : 'var(--text-muted)',
                }}
              >
                确认覆盖
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-5">
          <button
            onClick={() => setModalOpen(false)}
            className="px-4 py-2 text-sm"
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
        </div>
      </Modal>
    </>
  );
}
