import { useState } from 'react';
import { SegmentedControl, labelCase } from '@okjt/ui';

/**
 * Which part of a card shows, and the switch that chooses it. Without `tab`
 * the card remembers it itself. A tab that goes away leaves the first one.
 */
export function useCardTabs(tabs, { label = 'Parts', tab, onTabChange } = {}) {
  const [own, setOwn] = useState(null);
  const list = (tabs || []).filter((t) => t && !t.hidden);
  if (!list.length) return null;
  const chosen = tab === undefined ? own : tab;
  const shown = list.find((t) => t.id === chosen) || list[0];
  return {
    id: shown.id,
    content: shown.render ? shown.render() : shown.content,
    // One part needs no switch. More than fit across a phone slide under the thumb; the padding keeps the focus ring whole.
    control: list.length > 1 && (
      <div data-card-tabs className="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
        <SegmentedControl
          size="sm"
          aria-label={label}
          options={list.map((t) => ({ value: t.id, label: labelCase(t.label) }))}
          value={shown.id}
          onChange={(id) => { setOwn(id); onTabChange?.(id); }}
        />
      </div>
    ),
  };
}

/**
 * CardTabs: a card with more than fits shows one part at a time. For a card of
 * a project's own; AdminSectionCard and a page's `sections` take `tabs`
 * themselves, with the switch in the card's header.
 *
 * The switch sits above the part, which gets the height that is left on a
 * page that fits the window, and brings its own padding, as a card does.
 *
 * @param {Array}    tabs          - [{ id, label, content | render(), hidden? }]; one alone shows no switch
 * @param {string}   [label]       - What the switch chooses, for screen readers (default "Parts")
 * @param {string}   [tab]         - The part to show, for a page that keeps it itself
 * @param {Function} [onTabChange] - Called with the id when the person switches
 * @param {string}   [className]
 */
export default function CardTabs({ tabs, label, tab, onTabChange, className = '' }) {
  const parts = useCardTabs(tabs, { label, tab, onTabChange });
  if (!parts) return null;
  return (
    <div className={`flex min-h-full flex-col fit:h-full ${className}`}>
      {parts.control && <div className="shrink-0 px-5 pt-4 pb-1">{parts.control}</div>}
      <div key={parts.id} data-card-tab={parts.id} className="flex min-h-0 min-w-0 flex-1 flex-col">{parts.content}</div>
    </div>
  );
}
