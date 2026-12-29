import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Container, HoverMark, MARK_HOST, useLinkHover } from '@okjt/site';
import { labelCase } from '@okjt/ui';

const HEAD = 'text-[length:0.875rem] lg:text-[length:1.125rem] font-semibold text-accent';

/** A column's name: a link where it has a page of its own. */
const Head = ({ column, onNavigate }) => (column.to
  ? <Link to={column.to} onClick={onNavigate} className={`${HEAD} hover:text-accent-strong`}>{labelCase(column.title)}</Link>
  : <div className={HEAD}>{labelCase(column.title)}</div>);

/** The panel under the bar: columns of links, then anything extra and the way to them all. */
function Panel({ id, useMenu, onNavigate }) {
  const { columns, extras, all } = useMenu();
  const mark = useLinkHover();
  const link = `text-sm text-body transition-colors hover:text-ink ${mark ? `${MARK_HOST} inline-block` : ''}`;
  return (
    <div id={id} className="absolute inset-x-0 top-full pt-2">
      <Container>
        <div className="okjt-float okjt-mega max-h-[calc(100svh-7rem)] overflow-y-auto rounded-3xl p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title} className={column.wide ? 'sm:col-span-2' : ''}>
                <Head column={column} onNavigate={onNavigate} />
                <ul className={`mt-3 ${column.wide ? 'grid gap-x-8 gap-y-3 sm:grid-cols-2' : 'space-y-3'}`}>
                  {column.items.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} onClick={onNavigate} className={link}>
                        <HoverMark on={mark} place="flush">{labelCase(item.label)}</HoverMark>
                        {item.note && ' '}
                        {item.note && <span className="okjt-mega-note block text-soft">{item.note}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {(extras || all) && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm">
              {extras && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="inline-flex items-center gap-2 font-semibold text-body">{extras.icon && <extras.icon className="h-4 w-4 text-accent" aria-hidden="true" />} {labelCase(extras.label)}:</span>
                  {extras.links.map((item) => <Link key={item.to} to={item.to} onClick={onNavigate} className={link}><HoverMark on={mark} place="flush">{labelCase(item.label)}</HoverMark></Link>)}
                </div>
              )}
              {all && <Link to={all.to} onClick={onNavigate} className="ml-auto inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-strong">{labelCase(all.label)} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}

/** The same, folded into the phone menu. */
function Fold({ id, label, useMenu, onNavigate }) {
  const { columns, extras, all } = useMenu();
  const mark = useLinkHover();
  const [open, setOpen] = useState(false);
  const parts = [...columns, ...(extras ? [{ title: extras.label, items: extras.links }] : [])];
  return (
    <div className="border-b border-line [&:nth-last-child(2)]:border-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={`${id}-phone`} className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-body ${mark ? MARK_HOST : 'hover:bg-tint'}`}>
        <HoverMark on={mark}>{label}</HoverMark> <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={`${id}-phone`} className="space-y-4 px-4 pb-4">
          {parts.map((column) => (
            <div key={column.title}>
              <Head column={column} onNavigate={onNavigate} />
              {column.items.map((item) => <Link key={item.to} to={item.to} onClick={onNavigate} className={`block py-1.5 text-sm text-body hover:text-ink ${mark ? MARK_HOST : ''}`}><HoverMark on={mark} place="flush">{labelCase(item.label)}</HoverMark></Link>)}
            </div>
          ))}
          {all && <Link to={all.to} onClick={onNavigate} className="block text-sm font-semibold text-accent">{labelCase(all.label)}</Link>}
        </div>
      )}
    </div>
  );
}

/**
 * A `mega` for one of the bar's items (@okjt/site): the panel on a laptop and
 * the fold on a phone, from one hook that gives its columns (lib/menus.js).
 */
export function megaMenu({ id, label, buttonLabel, useMenu }) {
  const Menu = (props) => <Panel {...props} useMenu={useMenu} />;
  const MobileList = (props) => <Fold {...props} id={id} label={label} useMenu={useMenu} />;
  return { id, buttonLabel, Menu, MobileList };
}
