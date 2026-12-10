import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icons';

export function Modal({ title, onClose, children, className = '' }: {
  title: string; onClose?: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={`paper-modal ${className}`} aria-labelledby="modal-title"
    onCancel={e => { e.preventDefault(); onClose?.(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose?.(); }}>
    <div className="modal-inner">
      {onClose && <button className="icon-button modal-close" aria-label="关闭" onClick={onClose}><Icon name="close" /></button>}
      <h2 id="modal-title">{title}</h2>
      {children}
    </div>
  </dialog>;
}
