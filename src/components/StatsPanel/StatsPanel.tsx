import { FileText, FolderOpen, Star, Clock } from 'lucide-react';
import { useCommandStore } from '../../store/commandStore';
import AnimatedNumber from '../common/AnimatedNumber';

export default function StatsPanel() {
  const { commands, categories } = useCommandStore();

  const totalCommands = commands.length;
  const totalCategories = categories.length;
  const totalFavorites = commands.filter((c) => c.isFavorite).length;

  const recentUsed = commands
    .filter((c) => c.lastCopiedAt)
    .sort((a, b) => (b.lastCopiedAt || '').localeCompare(a.lastCopiedAt || ''))
    .slice(0, 5);

  return (
    <div className="grid grid-cols-4 gap-4 mb-6 stats-grid">
      <StatCard icon={<FileText size={20} />} label="指令总数" value={totalCommands} color="var(--accent-blue)" />
      <StatCard icon={<FolderOpen size={20} />} label="分类总数" value={totalCategories} color="var(--accent-purple)" />
      <StatCard icon={<Star size={20} />} label="收藏数量" value={totalFavorites} color="#f59e0b" />

      <div
        className="glass-stat stats-recent"
        style={{ borderRadius: 'var(--radius-lg)', padding: 20 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Clock size={20} style={{ color: 'var(--accent-green)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>最近使用</span>
        </div>
        {recentUsed.length === 0 ? (
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>暂无使用记录</span>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {recentUsed.map((cmd) => (
              <li key={cmd.id} className="text-xs truncate" style={{ color: 'var(--text-secondary)' }} title={cmd.name}>
                <span style={{ color: 'var(--accent-green)', marginRight: 6 }}>·</span>
                {cmd.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="glass-stat" style={{ borderRadius: 'var(--radius-lg)', padding: 20 }}>
      <div className="flex items-center gap-2 mb-2">
        <span style={{ color }}>{icon}</span>
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      </div>
      <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)', textShadow: `0 0 20px ${color}40` }}>
        <AnimatedNumber value={value} />
      </div>
    </div>
  );
}
