import { render, screen } from '@testing-library/react'
import { Meter } from '../dist/index.js'

const budget = [{ label: 'paid', value: 280 }, { label: 'due', value: 90 }]
const kes = (n) => `KES ${n}`

describe('Meter', () => {
  it('says all of it in words, with what is left', () => {
    render(<Meter label="Budget" total={500} rest="Left" format={kes} parts={budget} />)
    expect(screen.getByRole('img', { name: 'Budget: paid KES 280, due KES 90, Left KES 130, of KES 500' })).toBeInTheDocument()
  })

  it('draws each part at its share, and lists them in Title Case', () => {
    const { container } = render(<Meter label="Budget" total={500} parts={budget} />)
    const [paid, due] = container.querySelectorAll('[role=img] span')
    expect(parseFloat(paid.style.width)).toBeCloseTo(56)
    expect(parseFloat(due.style.width)).toBeCloseTo(18)
    expect(screen.getByText('Paid')).toBeInTheDocument()
  })

  it('is whole by itself without a total', () => {
    const { container } = render(<Meter label="Guests" parts={[{ label: 'Yes', value: 30 }, { label: 'No', value: 10 }]} />)
    expect(container.querySelector('[role=img] span').style.width).toBe('75%')
    expect(screen.getByRole('img', { name: 'Guests: Yes 30, No 10' })).toBeInTheDocument()
  })

  it('fills up, and says by how much, when the parts are more than the whole', () => {
    const { container } = render(<Meter variant="ring" label="Budget" total={100} rest="Left" parts={[{ label: 'Paid', value: 112 }]} />)
    expect(screen.getByText('112%')).toBeInTheDocument()
    expect(container.querySelectorAll('circle')[1].style.strokeDasharray).toMatch(/^100[ ,]/)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Left 0')
  })

  it.each([[199.9, '99%'], [0.1, '1%'], [0, '0%'], [200, '100%']])('the ring never rounds up to full or down to none (%s of 200)', (value, text) => {
    render(<Meter variant="ring" label="Storage" total={200} parts={[{ label: 'Used', value }]} />)
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('puts up with nothing at all, and with what isn’t a number', () => {
    const { container } = render(<><Meter label="Empty" total={0} parts={[]} /><Meter variant="ring" label="Odd" total={10} parts={[{ label: 'Used', value: undefined }]} /></>)
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })

  it('can go without its list, and hold something else in the ring', () => {
    const { container } = render(<Meter variant="ring" legend={false} label="Seats" total={5} parts={[{ label: 'Taken', value: 3 }]}>3 of 5</Meter>)
    expect(container.querySelector('ul')).toBeNull()
    expect(screen.getByText('3 of 5')).toBeInTheDocument()
  })
})
