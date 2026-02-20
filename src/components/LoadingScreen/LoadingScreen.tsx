import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

const TITLE = '松哥的指令管理器';
const SESSION_KEY = 'imsystem_loaded';

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const alreadyLoaded = sessionStorage.getItem(SESSION_KEY) === '1';

  const [visible, setVisible] = useState(!alreadyLoaded && !prefersReduced);
  const [typedCount, setTypedCount] = useState(0);
  const [showVersion, setShowVersion] = useState(false);

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    // Typewriter: start after logo animation (300ms)
    const typeStart = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        i++;
        setTypedCount(i);
        if (i >= TITLE.length) {
          clearInterval(interval);
          setTimeout(() => setShowVersion(true), 100);
          setTimeout(() => {
            sessionStorage.setItem(SESSION_KEY, '1');
            setVisible(false);
            onComplete();
          }, 500);
        }
      }, 35);
      return () => clearInterval(interval);
    }, 300);

    return () => clearTimeout(typeStart);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="app-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
          }}
        >
          <div className="grid-overlay" />

          {/* Logo */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="logo-glow"
            style={{
              width: 72,
              height: 72,
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Terminal size={36} color="#fff" />
          </motion.div>

          {/* Title typewriter */}
          <div className="flex items-baseline gap-3">
            <h1
              className={typedCount < TITLE.length ? 'typewriter-cursor' : ''}
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
              }}
            >
              {TITLE.slice(0, typedCount)}
            </h1>
            {showVersion && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ fontSize: 14, color: 'var(--text-muted)' }}
              >
                V1.0
              </motion.span>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
