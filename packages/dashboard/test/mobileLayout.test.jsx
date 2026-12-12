import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render } from '@testing-library/react'
import { AdminCard } from '../dist/index.js'

// On a phone, a card wider than its column pushes the page sideways (phone
// Safari pans even where the body clips overflow). Found in naoa-dt: the
// dashboard's cards came out 393px wide in a 343px column.

// A grid with columns only from a breakpoint up gets one `auto` column on a
// phone, which grows to its widest unbroken line. `grid-cols-1` caps it.
const responsiveGridWithoutPhoneColumns = (code) => [...code.matchAll(/["'`]([^"'`]*)["'`]/g)]
  .map(([, classes]) => classes)
  .filter((c) => /(?:^|\s)grid(?:\s|$)/.test(c) && /(?:^|\s)[\w@\[\]-]+:grid-cols-/.test(c) && !/(?:^|\s)grid-cols-/.test(c))

describe('phone layout', () => {
  it('grids with breakpoint columns also set the phone column', () => {
    // Vitest runs in the package folder (jsdom's import.meta.url isn't a file URL).
    const src = join(process.cwd(), 'src')
    for (const file of readdirSync(src).filter((f) => /\.jsx?$/.test(f))) {
      expect(responsiveGridWithoutPhoneColumns(readFileSync(join(src, file), 'utf8')), file).toEqual([])
    }
  })

  it('AdminCard can shrink inside a grid or flex row', () => {
    const { container } = render(<AdminCard><p>Content</p></AdminCard>)
    expect(container.firstChild).toHaveClass('min-w-0')
  })
})
