import { Terminal, Plus } from 'lucide-react';
import SearchBar from '../SearchBar/SearchBar';

interface HeaderProps {
  onAddCommand: () => void;
}

export default function Header({ onAddCommand }: HeaderProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 glass-header"
      style={{
        height: 64,
        borderBottom: '1px solid var(--border-default)',
      }}
    >
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="flex items-center justify-center"
          style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
          }}
        >
          <Terminal size={20} color="#fff" />
        </div>
        <h1 className="text-lg font-semibold header-title-text" style={{ color: 'var(--text-primary)' }}>
          松哥的指令管理器
        </h1>
        <span
          className="text-xs font-medium px-2 py-0.5 header-version"
          style={{
            color: 'var(--text-muted)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-default)',
          }}
        >
          V1.0
        </span>
      </div>

      <SearchBar />

      <button
        onClick={onAddCommand}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium btn-glow"
        style={{
          borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(135deg, var(--accent-blue), #0099cc)',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <Plus size={18} />
        新增指令
      </button>
    </header>
  );
}
