import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AdminToolbarSearch from '../src/AdminToolbarSearch.jsx';

describe('AdminToolbarSearch', () => {
  // With glass.css the box is blurred, and a blurred element is painted over
  // positioned neighbours that come before it: the magnifier disappeared.
  it('keeps the search icon and the clear button over the box', () => {
    const { container } = render(<AdminToolbarSearch value="guest" onChange={() => {}} />);
    expect(container.querySelector('svg.pointer-events-none')).toHaveClass('z-[1]');
    expect(screen.getByRole('button', { name: 'Clear search' })).toHaveClass('z-[1]');
  });
});
