import { useRef, useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';

export default function SearchBar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { searchQuery, setSearchQuery } = useCommandStore();
  const [local, setLocal] = useState(searchQuery);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setLocal(searchQuery);
  }, [searchQuery]);

  const handleChange = (value: string) => {
    setLocal(value);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSearchQuery(value), 200);
  };

  const handleClear = () => {
    setLocal('');
    setSearchQuery('');
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const [focused, setFocused] = useState(false);

  return (
    <div
      className="flex items-center gap-2 px-3 transition-all duration-200 search-bar-desktop"
      style={{
        width: 400,
        maxWidth: '50vw',
        height: 40,
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-tertiary)',
        border: `1px solid ${focused ? 'var(--accent-blue)' : 'var(--border-default)'}`,
        boxShadow: focused ? '0 0 12px rgba(0, 212, 255, 0.15)' : 'none',
      }}
    >
      <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
      <input
        ref={inputRef}
        type="text"
        value={local}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') handleClear(); }}
        placeholder="搜索指令名称、内容或描述..."
        className="flex-1 text-sm outline-none"
        style={{ backgroundColor: 'transparent', border: 'none', color: 'var(--text-primary)' }}
      />
      {local ? (
        <button
          onClick={handleClear}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: 0 }}
          title="清除搜索"
        >
          <X size={16} />
        </button>
      ) : (
        <kbd
          className="text-xs px-1.5 py-0.5"
          style={{
            borderRadius: 4,
            border: '1px solid var(--border-default)',
            color: 'var(--text-muted)',
            fontSize: 11,
            fontFamily: 'var(--font-body)',
          }}
        >
          ⌘K
        </kbd>
      )}
    </div>
  );
}
