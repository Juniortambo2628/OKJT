import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useSignedIn, useSite } from './SiteProvider.js';
import { Container, Logo, PillLink } from './ui.js';
import { HoverMark, MARK_HOST, useLinkHover } from './HoverMark.js';
import { labelCase } from './labelCase.js';
import { SearchButton, useSearchKeys } from '@okjt/ui/search';
import SiteSearch from './SiteSearch.js';

const MENU = 'okjt:site-menu';
const tellMenu = (detail) => window.dispatchEvent(new CustomEvent(MENU, { detail }));

/** The top bar's phone menu, from anywhere on the page (a tab bar's Menu, a link that opens a dialog). */
export const openSiteMenu = () => tellMenu(() => true);
export const closeSiteMenu = () => tellMenu(() => false);
export const toggleSiteMenu = () => tellMenu((open) => !open);

/**
 * The marketing pages' top bar: logo, a pill of page links, and the account
 * links. `overlay` = transparent over a hero photo until the page scrolls.
 *
 * Items come from `site.nav`. An item may open a large menu: give it
 * `mega: { Menu, MobileList, id, buttonLabel }` (Menu renders under the bar,
 * MobileList in the phone menu; both get `onNavigate` to close). Several items
 * may have one, each with its own `id`; one is open at a time.
 *
 * `within: ['/how-we-work', '/kit']` on an item: the other pages its menu holds,
 * so the item shows as the current one on them too.
 *
 * `site.themeToggle`: a component (e.g. ThemeToggle from @okjt/ui) shown
 * beside the account links and, on phones, beside the menu button. It gets
 * `className` with the bar's colours (white over the hero).
 *
 * `site.HeaderStart`, `site.HeaderEnd`: the project's own pieces after the logo
 * and at the bar's end (a Back link; a signed-in person's bell and menu), each
 * drawn once, at every width. They get `className`, as the toggle does.
 *
 * `openSiteMenu()`, `closeSiteMenu()` and `toggleSiteMenu()` work the phone menu
 * from elsewhere (a tab bar's Menu).
 *
 * `site.search`: a search button in the same places, for the whole site (see SiteSearch).
 */
export default function SiteNav({ overlay = false }) {
  const { nav, accountLinks: links, themeToggle: Toggle, HeaderStart, HeaderEnd, search } = useSite();
  const isAuthenticated = useSignedIn();
  const mark = useLinkHover();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The open large menu's item (its address), or null.
  const [mega, setMega] = useState(null);
  const megaItem = nav.find((item) => item.mega && item.to === mega);
  const header = useRef(null);
  const [searching, setSearching] = useSearchKeys(Boolean(search));

  // Publish the bar's height so sticky bars under it (SectionNav) sit flush
  // below it instead of tucking their top under it.
  useEffect(() => {
    const el = header.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const set = () => root.style.setProperty('--okjt-nav-h', `${el.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el, { box: 'border-box' });
    return () => { observer.disconnect(); root.style.removeProperty('--okjt-nav-h'); };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const change = (e) => setOpen(e.detail);
    window.addEventListener(MENU, change);
    return () => window.removeEventListener(MENU, change);
  }, []);

  useEffect(() => {
    if (!mega) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMega(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mega]);

  const light = overlay && !scrolled && !open && !mega;
  const closeAll = () => { setMega(null); setOpen(false); };
  // Between 1024 and 1280 px the search button takes the room the links give up.
  const pillLink = ({ isActive }) => `rounded-full ${search ? 'whitespace-nowrap px-4 max-xl:px-2.5' : 'px-4'} py-2 text-[length:max(13px,var(--okjt-min-text,0px))] leading-[0.6875lh] font-semibold transition-colors ${
    isActive
      ? 'bg-surface text-ink shadow-sm'
      : `${light ? 'text-white/85 hover:text-white' : 'text-soft hover:text-ink'}${mark ? ` ${MARK_HOST}` : ''}`
  }`;
  // The label, with the hover dot when it is on (never on the current page).
  const label = (item, active = false) => <HoverMark on={mark && !active} tone={light ? 'soft' : 'accent'}>{labelCase(item.label)}</HoverMark>;
  // "/#pricing" is a place on the home page, not a page of its own.
  const isPage = (to) => !to.includes('#');
  const toggleClass = `inline-flex items-center justify-center rounded-full p-2 transition-colors ${light ? 'text-white/85 hover:text-white' : 'text-body hover:text-ink'}`;
  const searchButton = search && <SearchButton className={toggleClass} onClick={() => { closeAll(); setSearching(true); }} />;
  const menuButton = (
    <button
      type="button"
      className={`rounded-full p-2 lg:hidden ${light ? 'text-white' : 'text-body'}`}
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      onClick={() => setOpen((v) => !v)}
    >
      {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
    </button>
  );

  const account = (
    <div className="hidden items-center gap-3 lg:flex">
      {searchButton}
      {Toggle && <Toggle className={toggleClass} />}
      {isAuthenticated ? (
        <PillLink to={links.home.to} variant={light ? 'light' : 'dark'} size="sm">{links.home.label}</PillLink>
      ) : (
        <>
          <Link to={links.signIn.to} className={`text-[length:max(13px,var(--okjt-min-text,0px))] leading-4 font-semibold ${light ? 'text-white hover:text-white/80' : 'text-body hover:text-ink'}`}>{labelCase(links.signIn.label)}</Link>
          <PillLink to={links.signUp.to} variant={light ? 'light' : 'dark'} size="sm" className={search ? 'whitespace-nowrap' : ''}>{links.signUp.label}</PillLink>
        </>
      )}
    </div>
  );
  const phoneTools = Toggle || search ? (
    <div className="flex items-center gap-1 lg:hidden">
      {searchButton}
      {Toggle && <Toggle className={toggleClass} />}
      {menuButton}
    </div>
  ) : menuButton;

  return (
    <header ref={header} onMouseLeave={() => setMega(null)} className={`okjt-site-nav ${light ? 'okjt-site-nav-over' : 'okjt-site-nav-solid'} fixed inset-x-0 top-0 z-40 transition-all duration-300 ${light ? 'py-5' : 'border-b border-line/70 bg-tint/85 py-3 backdrop-blur-xl'}`}>
      <Container className="flex items-center justify-between gap-4">
        {HeaderStart
          ? <div className="flex min-w-0 items-center gap-3"><Logo light={light} /><HeaderStart className={toggleClass} /></div>
          : <Logo light={light} />}

        <nav aria-label="Main" className={`hidden items-center gap-1 rounded-full p-1 lg:flex ${light ? 'border border-white/30 bg-white/10 backdrop-blur-md' : 'border border-line bg-tint/70'}`}>
          {nav.map((item) => {
            if (item.mega) {
              const isOpen = mega === item.to;
              const holds = (item.within ?? []).some((path) => pathname === path || pathname.startsWith(`${path}/`));
              const lit = (isActive) => isActive || holds || isOpen;
              return (
                <span key={item.to} className="flex items-center" onMouseEnter={() => setMega(item.to)}>
                  <NavLink to={item.to} onClick={closeAll} className={(state) => `${pillLink({ isActive: lit(state.isActive) })} pr-1`}>{(state) => label(item, lit(state.isActive))}</NavLink>
                  <button
                    type="button"
                    aria-label={`${item.label}: ${item.mega.buttonLabel}`}
                    aria-expanded={isOpen}
                    aria-controls={item.mega.id}
                    // Hovering already opens it, so a mouse click keeps it open; keyboards toggle.
                    onClick={(e) => setMega((v) => (e.detail === 0 && v === item.to ? null : item.to))}
                    className={`grid min-h-[24px] min-w-[24px] place-items-center rounded-full p-1.5 ${light ? 'text-white/85 hover:text-white' : 'text-soft hover:text-ink'}`}
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </span>
              );
            }
            return isPage(item.to)
              ? <NavLink key={item.to} to={item.to} end className={pillLink} onMouseEnter={() => setMega(null)}>{({ isActive }) => label(item, isActive)}</NavLink>
              : <Link key={item.to} to={item.to} className={pillLink({ isActive: false })} onMouseEnter={() => setMega(null)}>{label(item)}</Link>;
          })}
        </nav>

        {HeaderEnd ? (
          <div className="flex shrink-0 items-center gap-3">
            {account}
            <HeaderEnd className={toggleClass} />
            {phoneTools}
          </div>
        ) : <>{account}{phoneTools}</>}
      </Container>

      {megaItem && <megaItem.mega.Menu id={megaItem.mega.id} onNavigate={closeAll} />}

      {open && (
        <Container className="lg:hidden">
          <nav aria-label="Main" className="mt-3 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl border border-line bg-surface p-3 shadow-xl">
            {nav.map((item) => (item.mega
              ? <item.mega.MobileList key={item.to} onNavigate={closeAll} />
              : <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={`block rounded-2xl px-4 py-3 text-body ${mark ? MARK_HOST : 'hover:bg-tint'}`}>{label(item)}</Link>))}
            <div className="mt-2 flex gap-3 border-t border-line pt-3">
              <PillLink to={isAuthenticated ? links.home.to : links.signIn.to} variant="outline" size="sm" className="flex-1">
                {isAuthenticated ? links.home.label : links.signIn.label}
              </PillLink>
              {!isAuthenticated && <PillLink to={links.signUp.to} size="sm" className="flex-1">{links.signUp.label}</PillLink>}
            </div>
          </nav>
        </Container>
      )}

      {searching && <SiteSearch onClose={() => setSearching(false)} />}
    </header>
  );
}
