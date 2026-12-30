/**
 * A card. `contrast` gives it the opposite colours, dark on a light page and
 * light on a dark one, for the one thing on a page that should be seen first.
 */
export default function AdminCard({ children, className = '', padding = true, contrast = false }) {
  return (
    <div className={`min-w-0 okjt-panel bg-surface rounded-2xl border border-tone-100 ${padding ? 'p-4 sm:p-5' : ''}${contrast ? ' okjt-contrast' : ''} ${className}`}>
      {children}
    </div>
  );
}
