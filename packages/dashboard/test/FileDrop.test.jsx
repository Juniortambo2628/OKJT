import { fireEvent, render, screen } from '@testing-library/react'
import { FileDrop } from '../dist/index.js'

const png = new File(['x'], 'a.png', { type: 'image/png' })
const pdf = new File(['x'], 'b.PDF', { type: '' })
const zip = new File(['x'], 'c.zip', { type: 'application/zip' })
const zone = () => document.querySelector('[data-file-drop]')

describe('FileDrop', () => {
  it('takes files that are chosen, dropped or pasted', () => {
    const onFiles = vi.fn()
    render(<><FileDrop onFiles={onFiles} accept="image/*,.pdf" multiple title="Drop receipts here" hint="JPG or PDF" /><input aria-label="Name" /></>)
    fireEvent.change(screen.getByLabelText('Drop receipts here'), { target: { files: [png] } })
    expect(onFiles).toHaveBeenLastCalledWith([png])
    fireEvent.dragOver(zone())
    expect(screen.getByText('Let go to add')).toBeInTheDocument()
    fireEvent.drop(zone(), { dataTransfer: { files: [png, pdf] } })
    expect(onFiles).toHaveBeenLastCalledWith([png, pdf])
    fireEvent.paste(document.body, { clipboardData: { files: [png] } })
    expect(onFiles).toHaveBeenCalledTimes(3)
    fireEvent.paste(screen.getByLabelText('Name'), { clipboardData: { files: [png] } })
    expect(onFiles).toHaveBeenCalledTimes(3)
  })

  it('leaves out a dropped file of another kind, and says so', () => {
    const onFiles = vi.fn()
    render(<FileDrop onFiles={onFiles} accept="image/*,.pdf" multiple />)
    fireEvent.drop(zone(), { dataTransfer: { files: [png, zip] } })
    expect(onFiles).toHaveBeenCalledWith([png])
    expect(screen.getByRole('status')).toHaveTextContent('left out')
  })

  it('takes one file unless told otherwise, and none while disabled', () => {
    const onFiles = vi.fn()
    const { rerender } = render(<FileDrop onFiles={onFiles} />)
    fireEvent.drop(zone(), { dataTransfer: { files: [png, pdf] } })
    expect(onFiles).toHaveBeenCalledWith([png])
    rerender(<FileDrop onFiles={onFiles} disabled />)
    fireEvent.drop(zone(), { dataTransfer: { files: [png] } })
    expect(onFiles).toHaveBeenCalledTimes(1)
  })
})
