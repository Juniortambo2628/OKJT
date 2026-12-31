import { useEffect, useId, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import DashboardIcon from './DashboardIcon.js';
import Drawing from './Drawing.js';
import { useComponentDefaults } from './DashboardProvider.js';

/** Whether a file is one of `accept`'s kinds: the browser checks this when choosing, never when dropping. */
export function accepts(file, accept) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean)
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
}

/**
 * Where files go in: choose, drop, or paste a screenshot. In the opposite
 * colours with the theme's drawing, so it is the first thing seen on a page
 * about uploading.
 *
 * @param {Function} onFiles          - (files) => void, only files of the right kind
 * @param {string}   [accept]         - as an input's ('image/*,.pdf')
 * @param {boolean}  [multiple]
 * @param {boolean}  [paste=true]     - a picture pasted anywhere on the page (not in a field) goes in too
 * @param {string}   [title]
 * @param {ReactNode} [hint]          - the kinds and the size that can go in
 * @param {*}        [icon]
 * @param {boolean}  [compact]        - one row, for adding more beside a list
 * @param {boolean}  [contrast=true]
 * @param {boolean}  [disabled]
 * @param {ReactNode} [children]      - other ways in (a button), under the words
 */
export default function FileDrop(ownProps) {
  const {
    onFiles, accept, multiple = false, paste = true, title = 'Drop files here, or choose them', hint, icon, compact = false,
    contrast = true, disabled = false, className = '', children, ...rest
  } = useComponentDefaults('FileDrop', ownProps);
  const id = useId();
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState(false);
  const latest = useRef(null);

  const take = (list) => {
    const all = Array.from(list || []);
    if (!all.length || disabled) return;
    const good = all.filter((f) => accepts(f, accept));
    setRefused(good.length < all.length);
    if (good.length) onFiles(multiple ? good : good.slice(0, 1));
  };
  latest.current = take;

  useEffect(() => {
    if (!paste) return undefined;
    const onPaste = (e) => {
      if (e.target.closest?.('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
      if (e.clipboardData?.files?.length) latest.current(e.clipboardData.files);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [paste]);

  return (
    <div
      {...rest}
      data-file-drop
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer?.files); }}
      className={`relative isolate flex overflow-hidden rounded-2xl border-2 border-dashed transition-colors focus-within:border-accent hover:border-accent ${compact ? 'flex-row items-center gap-3 p-3' : 'flex-col items-center justify-center gap-4 p-6 text-center'} ${contrast ? 'okjt-contrast bg-[var(--okjt-glass-solid,var(--color-surface))]' : 'bg-surface'} ${over ? 'border-accent' : 'border-contrast/25'} ${disabled ? 'opacity-60' : ''} ${className}`}
    >
      <Drawing fade="radial-gradient(farthest-side, transparent 45%, #000)" className={`inset-0 transition-opacity ${over ? 'opacity-80' : 'opacity-35'}`} />
      <label className={`flex min-w-0 ${disabled ? '' : 'cursor-pointer'} ${compact ? 'flex-1 items-center gap-3' : 'flex-col items-center gap-3 after:absolute after:inset-0'}`}>
        <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full border border-contrast/15 bg-accent/10 text-accent-dark ${compact ? 'h-9 w-9' : 'h-14 w-14'}`}>
          <DashboardIcon icon={icon} fallback={Upload} className={compact ? 'h-4 w-4' : 'h-6 w-6'} />
        </span>
        <span className="block min-w-0">
          <span className={`block font-semibold text-ink ${compact ? 'text-sm' : 'text-lg leading-snug'}`}>{over ? 'Let go to add' : title}</span>
          {hint && <span id={`${id}-hint`} className={`block text-soft ${compact ? 'text-xs' : 'mt-1 text-sm'}`}>{hint}</span>}
        </span>
        <input type="file" className="sr-only" accept={accept} multiple={multiple} disabled={disabled}
          aria-label={title} aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
      </label>
      {children && <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">{children}</div>}
      <p role="status" className={refused ? `text-sm font-medium text-ink ${compact ? '' : 'relative'}` : 'sr-only'}>{refused ? 'Some files were left out: they are not a kind that can go here.' : ''}</p>
    </div>
  );
}
