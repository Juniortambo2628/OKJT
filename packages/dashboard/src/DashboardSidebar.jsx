import { Link, useLocation } from 'react-router-dom';
import { labelCase } from '@okjt/ui';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useCollaboration } from './CollaborationContext.js';
import { useDashboard } from './DashboardProvider.js';
import Drawing from './Drawing.js';
import { useModules } from './modules.js';
import { SidebarGroups, SidebarLink } from './SidebarNav.js';
import { sidebarActivePath } from './tabBar.js';

// Glass like the cards, a little in from the window's edges; solid as the
// phone's drawer, which opens over the page, and for less transparency.
const GLASS = 'isolate overflow-hidden border border-[var(--okjt-glass-line,var(--color-line))] bg-[var(--okjt-glass-solid,var(--color-paper))] max-lg:rounded-r-2xl lg:left-3 lg:top-3 lg:h-[calc(100%-1.5rem)] lg:rounded-2xl lg:bg-[var(--okjt-glass,var(--color-surface))] lg:backdrop-blur-[22px] lg:backdrop-saturate-[1.4] lg:[@media(prefers-reduced-transparency:reduce)]:bg-[var(--okjt-glass-solid,var(--color-paper))] ';

/**
 * The dashboard's sidebar: the logo, then the pages in groups
 * (DashboardProvider `shell.nav`: [{ title?, items: [{ path, icon, label, id }] }]).
 * Each page shows who else is on it and how many changes others made since
 * you last opened it (or the item's own `badge`). Below lg it slides in over the page. With
 * `shell.collapsible`, `collapsed` folds it to a rail of icons on wide screens.
 * `shell.frame: 'glass'` makes it a glass card with the theme's drawing, in
 * the theme's own colours; `shell.navGroups: 'collapse'` folds its groups.
 */
export default function DashboardSidebar({ isOpen, onClose, collapsed = false }) {
  const location = useLocation();
  const { home, shell } = useDashboard();
  const { moduleForPath } = useModules();
  // "New" badges: changes by others since you last opened a module; avatars:
  // who else is on that page right now.
  const { badges, presence } = useCollaboration();
  // The rail only applies on wide screens: the phone menu always shows labels.
  const rail = collapsed && !isOpen;
  // One current item: the longest match (a nested page marks Sales, not
  // Tickets and Sales).
  const activePath = sidebarActivePath(shell.nav, location.pathname, home.path);
  const glass = shell.frame === 'glass';
  const stateOf = (item) => {
    const isActive = item.path === activePath;
    const moduleKey = moduleForPath(item.path)?.key;
    return {
      isActive,
      newCount: isActive ? 0 : item.badge ?? (badges[moduleKey] || 0),
      here: presence.filter(p => p.current_module === moduleKey),
    };
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[rgb(0_0_0/0.5)] z-[60] lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`admin-sidebar fixed left-0 top-0 h-full ${isOpen ? 'z-[61] lg:z-50' : 'z-50'} lg:translate-x-0 ${glass ? GLASS : ''}${shell.sidebarClass} ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform lg:transition-none`}
        style={{
          width: rail ? shell.railWidth : shell.sidebarWidth,
          background: glass ? undefined : shell.sidebarBackground,
        }}
      >
        {glass && !rail && <Drawing className="inset-x-0 bottom-0 h-[min(18rem,50%)] opacity-50" />}
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={`${rail ? 'p-2 py-4' : shell.logoBoxClass} flex items-center justify-center relative`}>
            <Link to={shell.logo.to} className="flex items-center justify-center">
              <img
                src={shell.logo.src}
                alt={shell.logo.alt}
                className={`${rail ? shell.railLogoClass : shell.logoClass}${shell.logo.darkSrc ? ' [[data-theme=dark]_&]:hidden' : ''}`}
              />
              {shell.logo.darkSrc && (
                <img
                  src={shell.logo.darkSrc}
                  alt={shell.logo.alt}
                  className={`${rail ? shell.railLogoClass : shell.logoClass} hidden [[data-theme=dark]_&]:block`}
                />
              )}
            </Link>
            <button
              aria-label="Close menu"
              onClick={onClose}
              className={`lg:hidden absolute right-4 top-1/2 -translate-y-1/2 ${glass ? 'text-soft hover:text-ink' : 'text-white/60 hover:text-white'}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav aria-label="Main" className={`flex-1 ${shell.navClass} overflow-y-auto`} style={{ scrollbarWidth: 'thin', scrollbarColor: shell.sidebarScrollbar }}>
            {shell.navGroups === 'collapse' ? (
              <SidebarGroups shell={shell} rail={rail} stateOf={stateOf} onPicked={() => onClose()} />
            ) : shell.nav.map((section, sectionIndex) => (
              <div key={section.title || sectionIndex} className={sectionIndex > 0 ? 'mt-4' : ''}>
                {section.title && !rail && <p className={shell.navTitleClass}>{labelCase(section.title)}</p>}
                {section.title && rail && <div aria-hidden="true" className={`mx-3 mb-2 h-px ${glass ? 'bg-contrast/10' : 'bg-white/10'}`} />}
                <ul className="space-y-0.5" aria-label={section.title || undefined}>
                  {section.items.map((item) => (
                    <li key={item.path}><SidebarLink item={item} {...stateOf(item)} rail={rail} shell={shell} onClick={() => onClose()} /></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

        </div>
      </motion.aside>
    </>
  );
}
