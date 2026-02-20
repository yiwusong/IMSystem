import { Download } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';
import { exportData } from '../../utils/export';
import toast from 'react-hot-toast';

export default function ExportButton() {
  const { commands, categories } = useCommandStore();

  const handleExport = () => {
    exportData(commands, categories);
    toast.success(`数据已导出，共 ${commands.length} 条指令`);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-3 px-3 py-2 w-full text-left text-sm font-medium transition-colors duration-150"
      style={{
        borderRadius: 'var(--radius-sm)',
        color: 'var(--text-secondary)',
        backgroundColor: 'transparent',
        border: 'none',
        cursor: 'pointer',
      }}
    >
      <Download size={18} style={{ color: 'var(--text-muted)' }} />
      导出数据
    </button>
  );
}
