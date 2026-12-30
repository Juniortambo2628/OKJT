export default function AdminCard({ children, className = '', padding = true }) {
  return (
    <div className={`min-w-0 okjt-panel bg-surface rounded-2xl border border-tone-100 ${padding ? 'p-4 sm:p-5' : ''} ${className}`}>
      {children}
    </div>
  );
}
