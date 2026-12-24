import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import Overlay from './Overlay.js';
import Button from './Button.js';
import { DIALOG } from './dialogLook.js';
import { registerConfirmHost } from './feedback.js';

/** Renders the dialogs requested through confirmAction(). Mount once. */
export default function ConfirmHost() {
  const [request, setRequest] = useState(null); // { opts, resolve }
  const [typed, setTyped] = useState('');
  const confirmRef = useRef(null);

  useEffect(() => registerConfirmHost((opts, resolve) => {
    setTyped(opts.input?.defaultValue || '');
    setRequest({ opts, resolve });
  }), []);

  useEffect(() => {
    if (request && !request.opts.input && !request.opts.requireText) setTimeout(() => confirmRef.current?.focus(), 30);
  }, [request]);

  // Prompts resolve the typed text (or null); confirmations resolve true/false.
  const close = (accepted) => {
    const isPrompt = !!request?.opts.input;
    request?.resolve(isPrompt ? (accepted ? typed.trim() : null) : accepted);
    setRequest(null);
  };

  const opts = request?.opts;
  const danger = opts?.tone === 'danger';
  const blocked = (opts?.requireText && typed.trim() !== opts.requireText) || (opts?.input && !typed.trim());

  return (
    <AnimatePresence>
      {request && (
        <Overlay onClose={() => close(false)} zIndex={300}>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby={opts.message ? 'confirm-message' : undefined}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className={`${DIALOG.card} ${DIALOG.corners} max-h-[88vh] w-full max-w-lg`}
          >
            <div className={DIALOG.header}><h2 id="confirm-title" className={DIALOG.title}>{opts.title}</h2></div>
            {(opts.message || opts.input || opts.requireText) && (
              <div className={DIALOG.body}>
                {opts.message && <p id="confirm-message" className="text-sm text-body whitespace-pre-line">{opts.message}</p>}
                {opts.input && (
                  <form onSubmit={(e) => { e.preventDefault(); if (!blocked) close(true); }}>
                    <label className="block mt-4 text-sm text-body">
                      {opts.input.label}
                      <input
                        autoFocus
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        placeholder={opts.input.placeholder}
                        list={opts.input.suggestions?.length ? 'confirm-suggestions' : undefined}
                        className="mt-1 w-full px-3 py-2 rounded-lg border border-line-strong bg-transparent text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                      />
                    </label>
                    {opts.input.suggestions?.length > 0 && (
                      <datalist id="confirm-suggestions">
                        {opts.input.suggestions.map((s) => <option key={s} value={s} />)}
                      </datalist>
                    )}
                  </form>
                )}
                {opts.requireText && (
                  <label className="block mt-4 text-sm text-body">
                    Type <strong>{opts.requireText}</strong> to confirm
                    <input
                      autoFocus
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-lg border border-line-strong bg-transparent text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                    />
                  </label>
                )}
              </div>
            )}
            <div className={DIALOG.footer}>
              <Button onClick={() => close(false)}>{opts.cancelLabel}</Button>
              <Button
                ref={confirmRef}
                variant={danger ? 'danger' : 'secondary'}
                icon={danger ? AlertTriangle : undefined}
                disabled={blocked}
                onClick={() => close(true)}
              >
                {opts.confirmLabel}
              </Button>
            </div>
          </motion.div>
        </Overlay>
      )}
    </AnimatePresence>
  );
}
