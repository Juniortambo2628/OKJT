import { act, render, screen } from '@testing-library/react'
import { MessageHost, notifySuccess } from '../dist/index.js'

describe('MessageHost', () => {
  // react-hot-toast asks for reduced motion, which jsdom can't answer.
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: false })))
  afterEach(() => vi.unstubAllGlobals())

  it("shows messages, and on a phone leaves the corner to a dialog's close button", async () => {
    render(<MessageHost containerClassName="mine" />)
    act(() => notifySuccess('Saved'))
    const host = (await screen.findByText('Saved')).closest('.mine')
    expect(host).toHaveClass('max-sm:!right-[72px]')
    expect(host).toHaveStyle({ right: '16px' })
  })
})
