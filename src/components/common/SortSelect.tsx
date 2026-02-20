import { ArrowDownUp } from 'lucide-react';

export type SortOption = 'createdAt_desc' | 'copyCount_desc' | 'name_asc';

const SORT_LABELS: Record<SortOption, string> = {
  createdAt_desc: '最新创建',
  copyCount_desc: '使用频率',
  name_asc: '名称排序',
};

interface SortSelectProps {
  value: SortOption;
  onChange: (v: SortOption) => void;
}

export default function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <div className="flex items-center gap-2">
      <ArrowDownUp size={14} style={{ color: 'var(--text-muted)' }} />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        title="排序方式"
        className="text-xs outline-none"
        style={{
          backgroundColor: 'var(--bg-tertiary)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-sm)',
          padding: '4px 8px',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
        }}
      >
        {Object.entries(SORT_LABELS).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
    </div>
  );
}
