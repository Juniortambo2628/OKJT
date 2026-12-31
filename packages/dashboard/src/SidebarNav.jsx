import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ContextMenu, labelCase } from '@okjt/ui';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import CollaboratorAvatars from './CollaboratorAvatars.js';

const REVEAL = 'okjt:sidebar-reveal';
const OPEN_KEY = 'okjt.sidebar.group';
const remembered = () => { try { return localStorage.getItem(OPEN_KEY); } catch { return null; } };
const remember = (title) => { try { localStorage.setItem(OPEN_KEY, title || ''); } catch { /* not remembered */ } };

/** Opens the folded group that holds the sidebar link with this element id (the tour points at them). */
export function revealSidebarItem(id) {
  if (id && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(REVEAL, { detail: id }));
}

/** One page's link: its icon, its name, who else is on it and how many changes others made there. */
export function SidebarLink({ item, isActive, newCount, here, rail, shell, onClick }) {
  const label = [item.label, newCount && `${newCount} new`, here.length && `${here.map(p => p.name).join(', ')} here`]
    .filter(Boolean).join(', ');
  const glass = shell.frame === 'glass';
  return (
    <Link
      id={item.id}
      to={item.path}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      aria-label={rail || label !== item.label ? label : undefined}
      title={rail ? item.label : undefined}
      className={`${glass ? 'relative ' : ''}flex items-center ${rail ? 'justify-center' : 'gap-3'} ${shell.navItemClass} transition-all text-sm focus-visible:outline-2 ${glass ? 'focus-visible:outline-accent' : 'focus-visible:outline-white'} ${
        isActive ? shell.navActiveClass : shell.navIdleClass
      }`}
    >
      {rail ? (
        <span className="relative flex flex-shrink-0">
          <item.icon className="w-4 h-4" aria-hidden="true" />
          {newCount > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-accent" />}
        </span>
      ) : (
        <item.icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
      )}
      {!rail && <span className={shell.navLabelClass}>{item.label}</span>}
      {!rail && (here.length > 0 || newCount > 0) && (
        <span className="ml-auto flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <CollaboratorAvatars people={here} size="xs" max={2} />
          {newCount > 0 && <NewCount count={newCount} shell={shell} />}
        </span>
      )}
      {isActive && glass && (
        <motion.span layoutId="sidebar-indicator" aria-hidden="true" className="absolute left-1.5 top-1/2 -mt-2 h-4 w-0.5 rounded-full bg-accent" />
      )}
      {isActive && !rail && !glass && shell.currentDot && (
        <motion.div
          layoutId="sidebar-indicator"
          className={`${here.length ? '' : 'ml-auto'} w-1.5 h-1.5 rounded-full flex-shrink-0`}
          style={{ background: 'var(--color-accent)' }}
        />
      )}
    </Link>
  );
}

function NewCount({ count, shell }) {
  return (
    <span className={`min-w-[1.25rem] h-5 px-1.5 rounded-full ${shell.badgeClass} text-[length:max(10px,var(--okjt-min-text,0px))] font-bold flex items-center justify-center`}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

/**
 * The sidebar's groups folded to one line each (`shell.navGroups: 'collapse'`).
 * One is open at a time: the current page's, or the one last opened. A group
 * of one page, or without a title, shows its pages as they are. On the rail a
 * group is one icon that opens its pages in a menu.
 *
 * @param {(item) => object} stateOf - a page's { isActive, newCount, here }
 */
export function SidebarGroups({ shell, rail, stateOf, onPicked }) {
  const { nav } = shell;
  const folds = (section) => Boolean(section.title) && section.items.length > 1;
  const current = nav.find((s) => folds(s) && s.items.some((it) => stateOf(it).isActive))?.title;
  const [open, setOpen] = useState(() => current ?? remembered());
  const baseId = useId();

  // Going to a page opens its group.
  useEffect(() => { if (current) { setOpen(current); remember(current); } }, [current]);
  useEffect(() => {
    const reveal = (e) => {
      const group = nav.find((s) => folds(s) && s.items.some((it) => it.id === e.detail));
      if (group) setOpen(group.title);
    };
    window.addEventListener(REVEAL, reveal);
    return () => window.removeEventListener(REVEAL, reveal);
  }, [nav]);

  return nav.map((section, index) => {
    const key = section.title || index;
    if (!folds(section)) {
      return (
        <ul key={key} className="mb-0.5 space-y-0.5" aria-label={section.title || undefined}>
          {section.items.map((item) => <li key={item.path}><SidebarLink item={item} {...stateOf(item)} rail={rail} shell={shell} onClick={onPicked} /></li>)}
        </ul>
      );
    }
    const news = section.items.reduce((sum, it) => sum + stateOf(it).newCount, 0);
    if (rail) return <RailGroup key={key} section={section} news={news} current={current === section.title} stateOf={stateOf} shell={shell} />;
    const isOpen = open === section.title;
    const Icon = section.icon || section.items[0].icon;
    const id = `${baseId}-${index}`;
    return (
      <div key={key} className="mb-0.5">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          aria-label={!isOpen && news ? `${labelCase(section.title)}, ${news} new` : undefined}
          onClick={() => { const next = isOpen ? null : section.title; setOpen(next); remember(next); }}
          className={`flex w-full items-center gap-3 text-left text-sm transition-all focus-visible:outline-2 ${shell.frame === 'glass' ? 'focus-visible:outline-accent' : 'focus-visible:outline-white'} ${shell.navItemClass} ${shell.navIdleClass}`}
        >
          <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span className={shell.navLabelClass}>{labelCase(section.title)}</span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5">
            {!isOpen && news > 0 && <NewCount count={news} shell={shell} />}
            <ChevronDown aria-hidden="true" className={`h-4 w-4 opacity-60 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`} />
          </span>
        </button>
        {/* Kept in the page while closed, so it can slide and the tour can find its links. */}
        <div id={id} ref={(el) => el?.toggleAttribute('inert', !isOpen)} className={`grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <ul aria-label={section.title} className={`ml-5 min-h-0 space-y-0.5 overflow-hidden border-l pl-2 ${shell.frame === 'glass' ? 'border-contrast/10' : 'border-white/10'}`}>
            {section.items.map((item) => <li key={item.path}><SidebarLink item={item} {...stateOf(item)} shell={shell} onClick={onPicked} /></li>)}
          </ul>
        </div>
      </div>
    );
  });
}

function RailGroup({ section, news, current, stateOf, shell }) {
  const navigate = useNavigate();
  const [at, setAt] = useState(null);
  const Icon = section.icon || section.items[0].icon;
  const title = labelCase(section.title);
  return (
    <div className="mb-0.5">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={Boolean(at)}
        aria-label={news ? `${title}, ${news} new` : title}
        title={title}
        onClick={(e) => { const box = e.currentTarget.getBoundingClientRect(); setAt({ x: box.right + 8, y: box.top }); }}
        className={`flex w-full items-center justify-center transition-all focus-visible:outline-2 ${shell.frame === 'glass' ? 'focus-visible:outline-accent' : 'focus-visible:outline-white'} ${shell.navItemClass} ${current ? shell.navActiveClass : shell.navIdleClass}`}
      >
        <span className="relative flex">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {news > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-accent" />}
        </span>
      </button>
      {at && (
        <ContextMenu
          position={at}
          onClose={() => setAt(null)}
          items={section.items.map((item) => ({ label: item.label, icon: item.icon, checked: stateOf(item).isActive || undefined, onSelect: () => navigate(item.path) }))}
        />
      )}
    </div>
  );
}
