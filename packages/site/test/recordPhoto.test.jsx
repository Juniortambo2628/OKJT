import { describe, expect, it } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ImageCard, Photo, SiteProvider } from '../dist/index.js';

const site = { name: 'Test', usePhotos: () => ({ url: (key) => `/photos/${key.toLowerCase()}.webp`, alt: () => '' }) };
const show = (ui) => render(<MemoryRouter><SiteProvider site={site}>{ui}</SiteProvider></MemoryRouter>).container;
const pattern = (root) => root.querySelector('[data-artwork="record"]');

describe("a record's own pattern in place of a photo", () => {
  it('shows when there is no photo', () => {
    for (const image of [undefined, null, '', []]) {
      const root = show(<ImageCard image={image} seed="evt_1" title="Wanjiru and Otieno" />);
      expect(pattern(root)).not.toBeNull();
      expect(root.querySelector('img')).toBeNull();
    }
  });

  it('shows when the photo will not load, and not before', () => {
    const root = show(<Photo image="garden" seed="evt_1" />);
    expect(pattern(root)).toBeNull();
    fireEvent.error(root.querySelector('img'));
    expect(pattern(root)).not.toBeNull();
  });

  it('without a seed a photo that fails leaves the gradient, as before', () => {
    const root = show(<Photo image="garden" />);
    fireEvent.error(root.querySelector('img'));
    expect(pattern(root)).toBeNull();
    expect(root.querySelector('.okjt-photo').className).toContain('bg-gradient-to-br');
  });
});
