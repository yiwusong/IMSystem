import { FileText, Star, Plus, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useCommandStore } from '../../store/commandStore';
import ExportButton from '../ImportExport/ExportButton';
import ImportButton from '../ImportExport/ImportButton';

interface MobileNavProps {
  onAdd: () => void;
}

export default function MobileNav({ onAdd }: MobileNavProps) {
  const { setActiveCategoryId, setShowFavoritesOnly, showFavoritesOnly, categories, commands } = useCommandStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const getCount = (catId: string) => commands.filter((c) => c.categoryId === catId).length;

  return (
    <>
      {/* Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 glass-header flex items-center justify-around"
        style={{
          height: 56,
          borderTop: '1px solid var(--border-default)',
        }}
      >
        <TabBtn
          icon={<FileText size={20} />}
          label="全部"
          active={!showFavoritesOnly}
          onClick={() => { setActiveCategoryId(null); setShowFavoritesOnly(false); setDrawerOpen(false); }}
        />
        <TabBtn
          icon={<Star size={20} />}
          label="收藏"
          active={showFavoritesOnly}
          onClick={() => { setActiveCategoryId(null); setShowFavoritesOnly(true); setDrawerOpen(false); }}
        />
        <TabBtn
          icon={<Plus size={20} />}
          label="新增"
          onClick={() => { onAdd(); setDrawerOpen(false); }}
          accent
        />
        <TabBtn
          icon={drawerOpen ? <X size={20} /> : <Menu size={20} />}
          label="更多"
          onClick={() => setDrawerOpen(!drawerOpen)}
          active={drawerOpen}
        />
      </nav>

      {/* Drawer */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className="fixed bottom-14 left-0 right-0 z-40 glass-sidebar overflow-y-auto"
            style={{
              maxHeight: '60vh',
              borderTop: '1px solid var(--border-default)',
              padding: 16,
            }}
          >
            <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
              分类
            </p>
            <div className="flex flex-col gap-1 mb-4">
              {sorted.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategoryId(cat.id);
                    setShowFavoritesOnly(false);
                    setDrawerOpen(false);
                  }}
                  className="flex items-center gap-3 px-3 py-2 text-sm text-left"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="flex-1">{cat.name}</span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{getCount(cat.id)}</span>
                </button>
              ))}
            </div>
            <div style={{ height: 1, backgroundColor: 'var(--border-default)', margin: '8px 0' }} />
            <ExportButton />
            <ImportButton />
          </div>
        </>
      )}
    </>
  );
}

function TabBtn({ icon, label, active, onClick, accent }: {
  icon: React.ReactNode; label: string; active?: boolean; onClick: () => void; accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-0.5 py-1 px-4 transition-colors"
      style={{
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        color: accent ? 'var(--accent-blue)' : active ? 'var(--text-primary)' : 'var(--text-muted)',
      }}
    >
      {icon}
      <span className="text-[10px]">{label}</span>
    </button>
  );
}
