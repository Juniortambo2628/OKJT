import { useId } from 'react';
import { DIALOG, Overlay } from '@okjt/ui';
import { X } from 'lucide-react';

export default function AdminModal({ isOpen, onClose, title, children, size = 'md' }) {
  const titleId = useId();
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <Overlay onClose={onClose} closeOnBackdrop={false}>
      <div role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} className={`${DIALOG.card} ${DIALOG.corners} max-h-[88vh] w-full ${sizeClasses[size]} animate-in zoom-in duration-200`}>
        <div className={DIALOG.header}>
          <h2 id={titleId} className={DIALOG.title}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className={DIALOG.round}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className={DIALOG.body}>{children}</div>
      </div>
    </Overlay>
  );
}
