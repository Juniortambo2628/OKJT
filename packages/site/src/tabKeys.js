/** Arrow keys, Home and End for a list of tabs. `go(index)` picks one; focus follows. */
export function onTabKeys(event, index, count, go) {
  const last = count - 1;
  const next = {
    ArrowDown: index === last ? 0 : index + 1,
    ArrowRight: index === last ? 0 : index + 1,
    ArrowUp: index === 0 ? last : index - 1,
    ArrowLeft: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const list = event.currentTarget.closest('[role="tablist"]');
  go(next);
  list?.querySelectorAll('[role="tab"]')[next]?.focus();
}

/** Bring the chosen tab into view in its own row, without moving the page. */
export function showTab(list) {
  const tab = list?.querySelector('[aria-selected="true"]');
  if (!tab || list.scrollWidth <= list.clientWidth) return;
  const [row, box] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
  list.scrollLeft += box.left - row.left - (row.width - box.width) / 2;
}
