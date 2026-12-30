import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ImageCard, SiteProvider } from '../dist/index.js';

const site = { name: 'Test', usePhotos: () => ({ url: (key) => `/${key}.webp`, alt: () => '' }) };
const card = (props) => render(<MemoryRouter><SiteProvider site={site}><ImageCard image="garden" title="Garden Weddings" {...props} /></SiteProvider></MemoryRouter>).container.firstChild;
const shade = (el) => el.querySelector('.okjt-card-shade').className;
const TODAY = 'okjt-card-shade absolute inset-0 -z-10 bg-gradient-to-t from-ink-deep/85 via-ink-deep/25 to-transparent';

describe('ImageCard side and shade', () => {
  it('is as it was without them, or with values it doesn\'t know', () => {
    for (const props of [{}, { shade: 'medium' }, { side: 'toString', shade: 'toString' }, { side: null }]) {
      const el = card(props);
      expect(shade(el)).toBe(TODAY);
      expect(el.querySelector('h3').parentElement).toBe(el);
    }
  });

  it('puts the words at one side, over a shade from that side, from tablets up', () => {
    const left = card({ side: 'left' });
    expect(shade(left)).toContain('bg-gradient-to-t sm:bg-gradient-to-r');
    expect(left.querySelector('h3').parentElement.className).toBe('sm:max-w-[52%]');
    const right = card({ side: 'right' });
    expect(shade(right)).toContain('sm:bg-gradient-to-l');
    expect(right.querySelector('h3').parentElement.className).toContain('sm:ml-auto');
  });

  it('gets darker or lighter behind the words', () => {
    expect(shade(card({ shade: 'strong' }))).toContain('from-ink-deep/95');
    expect(shade(card({ shade: 'soft' }))).toContain('from-ink-deep/70');
  });

  it('is still one link', () => {
    card({ side: 'left', to: '/weddings', text: 'Under the trees' });
    expect(screen.getByRole('link', { name: /Garden Weddings/ })).toHaveAttribute('href', '/weddings');
  });
});
