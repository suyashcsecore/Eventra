import { useEffect } from 'react';

interface HomeModalProps {
  open: boolean;
  onClose: () => void;
}

export function HomeModal({ open, onClose }: HomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data === 'eventra-about' || e.data === 'eventra-back') {
        onClose();
        window.history.replaceState(null, '', '/');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('message', onMessage);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Home"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: '#0d0c11',
      }}
    >
      <iframe
        src="/bakery.html"
        title="Home"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
        }}
      />
    </div>
  );
}
