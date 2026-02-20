import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from './components/Layout/Header';
import CategoryList from './components/CategoryList/CategoryList';
import MainContent from './components/Layout/MainContent';
import CommandForm from './components/CommandForm/CommandForm';
import CommandDetail from './components/CommandDetail/CommandDetail';
import LoadingScreen from './components/LoadingScreen/LoadingScreen';
import MobileNav from './components/Layout/MobileNav';
import { useCommandStore } from './store/commandStore';
import type { Command } from './types';

export default function App() {
  const initializeStore = useCommandStore((s) => s.initializeStore);
  const [ready, setReady] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editCommand, setEditCommand] = useState<Command | null>(null);
  const [detailCommand, setDetailCommand] = useState<Command | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        handleAdd();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleAdd = () => {
    setEditCommand(null);
    setFormOpen(true);
  };

  const handleEdit = (cmd: Command) => {
    setEditCommand(cmd);
    setFormOpen(true);
  };

  const handleViewDetail = (cmd: Command) => {
    setDetailCommand(cmd);
    setDetailOpen(true);
  };

  if (!ready) {
    return <LoadingScreen onComplete={() => setReady(true)} />;
  }

  return (
    <div className="app-background" style={{ height: '100vh', position: 'relative' }}>
      <div className="grid-overlay" />
      <Header onAddCommand={handleAdd} />
      <CategoryList />
      <MainContent onEdit={handleEdit} onViewDetail={handleViewDetail} />

      <CommandForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editCommand={editCommand}
      />

      <CommandDetail
        command={detailCommand}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onEdit={handleEdit}
      />

      <div className="mobile-nav" style={{ display: 'none' }}>
        <MobileNav onAdd={handleAdd} />
      </div>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'rgba(26, 26, 46, 0.9)',
            backdropFilter: 'blur(12px)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            fontSize: 14,
          },
        }}
      />
    </div>
  );
}
