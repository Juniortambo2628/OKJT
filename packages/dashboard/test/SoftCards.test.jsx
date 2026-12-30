import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { AdminCard, AdminListPanel, AdminSectionCard, AdminSummaryCards } from '../dist/index.js';

describe("cards the theme's soft option can reach", () => {
  it('marks each kind of card', () => {
    const cards = [{ label: 'Guests', value: 248 }];
    for (const card of [<AdminCard>a</AdminCard>, <AdminListPanel>a</AdminListPanel>, <AdminSectionCard title="A">a</AdminSectionCard>,
      <AdminSummaryCards cards={cards} />, <AdminSummaryCards variant="bold" cards={cards} />]) {
      const { container, unmount } = render(card);
      expect(container.querySelectorAll('.okjt-panel')).toHaveLength(1);
      unmount();
    }
  });

  it('leaves a list without card chrome alone', () => {
    const { container } = render(<AdminListPanel plain>a</AdminListPanel>);
    expect(container.querySelector('.okjt-panel')).toBeNull();
  });
});
