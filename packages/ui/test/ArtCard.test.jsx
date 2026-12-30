import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArtCard, Artwork, ARTWORK_KINDS } from '../dist/index.js';

describe('Artwork', () => {
  it('is drawn in the theme\'s colours, with none of its own and no image', () => {
    for (const kind of ARTWORK_KINDS) {
      const html = renderToStaticMarkup(<Artwork kind={kind} />);
      expect(html).toContain('var(--color-accent)');
      expect(html).not.toMatch(/#[0-9a-f]{3,8}[";]|rgb\(|<image|https?:/i);
      expect(html).not.toContain('NaN');
      expect(html).toContain('aria-hidden="true"');
    }
  });

  it('two on a page keep their own gradients', () => {
    const { container } = render(<><Artwork /><Artwork /></>);
    const [a, b] = container.querySelectorAll('linearGradient');
    expect(a.id).not.toBe(b.id);
    expect(container.querySelector('g[stroke]').getAttribute('stroke')).toBe(`url(#${a.id})`);
    expect(a.id).toMatch(/^[\w-]+$/);
  });

  it('draws the ribbon for a kind it doesn\'t know', () => {
    const { container } = render(<Artwork kind="toString" />);
    expect(container.querySelector('linearGradient')).not.toBeNull();
  });
});

describe('the record\'s own pattern', () => {
  const draw = (seed) => renderToStaticMarkup(<Artwork kind="record" seed={seed} />);

  it('is the same each time for one record, and another for the next', () => {
    expect(draw('evt_7421')).toBe(draw('evt_7421'));
    expect(draw(7421)).toBe(draw('7421'));
    const ids = Array.from({ length: 50 }, (_, i) => draw(i + 1));
    expect(new Set(ids).size).toBe(50);
  });

  it('draws without a seed too, and in a card', () => {
    expect(draw(undefined)).toContain('<path');
    const { container } = render(<ArtCard art="record" seed={3} title="Wanjiru and Otieno" />);
    expect(container.querySelector('svg').outerHTML).toContain(draw(3).match(/d="[^"]+"/)[0]);
  });
});

describe('ArtCard', () => {
  it('is a plain card with its words and a heading', () => {
    const { container } = render(<ArtCard eyebrow="this month" title="Studio Plan" text="Renews 14 January" />);
    expect(container.firstChild.tagName).toBe('DIV');
    expect(screen.getByRole('heading', { level: 3, name: 'Studio Plan' })).toBeInTheDocument();
    expect(screen.getByText('This Month')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('is one link when it goes somewhere', () => {
    render(<ArtCard href="/plan" title="Studio Plan" />);
    expect(screen.getByRole('link', { name: 'Studio Plan' })).toHaveAttribute('href', '/plan');
  });

  it('takes a router\'s link', () => {
    const Link = ({ to, ...props }) => <a href={`/app${to}`} {...props} />;
    render(<ArtCard as={Link} to="/plan" title="Studio Plan" />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/app/plan');
  });

  it('is a button, with no heading or block inside it, when it only acts', () => {
    const onClick = vi.fn();
    const { container } = render(<ArtCard onClick={onClick} title="Studio Plan" text="Renews" />);
    fireEvent.click(screen.getByRole('button', { name: /Studio Plan/ }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    expect(container.querySelector('button :is(h3, p, div)')).toBeNull();
  });

  it('drifts only where motion is welcome, and stays still with drift={false}', () => {
    const still = render(<ArtCard drift={false} title="Studio Plan" />).container;
    expect(still.innerHTML).not.toMatch(/group|transition|hover/);
    const { container } = render(<ArtCard title="Studio Plan" />);
    expect(container.firstChild).toHaveClass('group/art');
    const moves = container.querySelector('svg').getAttribute('class').split(' ').filter((c) => /transition|duration|hover|ease/.test(c));
    expect(moves.length).toBeGreaterThan(3);
    moves.forEach((c) => expect(c).toMatch(/^motion-safe:/));
  });
});
