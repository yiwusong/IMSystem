import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 select-none">
      <div className="empty-float" style={{ color: 'var(--text-muted)' }}>
        {icon || <Inbox size={64} strokeWidth={1} />}
      </div>
      <h3 className="text-lg font-medium" style={{ color: 'var(--text-secondary)' }}>
        {title}
      </h3>
      {description && (
        <p className="text-sm" style={{ color: 'var(--text-muted)', maxWidth: 320, textAlign: 'center' }}>
          {description}
        </p>
      )}
    </div>
  );
}
