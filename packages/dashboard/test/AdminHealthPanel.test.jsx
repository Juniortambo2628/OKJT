import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AdminHealthPanel, HealthStatusBadge, useHealthCheck } from '../dist/index.js'

const REPORT = {
  status: 'degraded',
  timestamp: '2026-12-06T10:00:00+03:00',
  checks: {
    database: { label: 'Database', group: 'System', status: 'ok', message: 'Connected (sqlite)', ms: 2 },
    mail: { label: 'Email', group: 'System', status: 'warning', message: 'Nothing is sent: the mailer is "log"' },
    backups: { label: 'Backups', group: 'Data', status: 'error', message: 'No backup for 3 days' },
  },
  counts: { Guests: 42, Tables: 7 },
}

// Naoa's /test/health answer, before labels and groups: names only.
const NAOA = { status: 'healthy', timestamp: '2026-12-06T10:00:00Z', checks: { database: { status: 'ok', message: 'Connected' } } }

describe('AdminHealthPanel', () => {
  it('shows each check with its status, grouped, and the counts', () => {
    render(<AdminHealthPanel report={REPORT} />)
    expect(screen.getByText('Something needs a look')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'System' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Data' })).toBeInTheDocument()
    const backups = document.querySelector('[data-health-check="backups"]')
    expect(backups).toHaveAttribute('data-status', 'error')
    expect(within(backups).getByText('Not working')).toBeInTheDocument()
    expect(within(backups).getByText('No backup for 3 days')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('Guests')).toBeInTheDocument()
  })

  it("reads Naoa's report as it is: the name stands in for the label", () => {
    render(<AdminHealthPanel report={NAOA} />)
    expect(screen.getByText('All systems working')).toBeInTheDocument()
    expect(screen.getByText('database')).toBeInTheDocument()
  })

  it('loads the report itself, unwraps the kit envelope, and runs again', async () => {
    const load = vi.fn().mockResolvedValue({ success: true, data: REPORT })
    render(<AdminHealthPanel load={load} />)
    await screen.findByText('Something needs a look')
    expect(load).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: /Run again/ }))
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  })

  it('says so when the check does not answer', async () => {
    render(<AdminHealthPanel load={() => Promise.reject(new Error('Network Error'))} />)
    expect(await screen.findByText(/did not answer: Network Error/)).toBeInTheDocument()
  })

  it('with report and onRun, the page owns the data', async () => {
    const onRun = vi.fn()
    render(<AdminHealthPanel report={REPORT} onRun={onRun} labels={{ degraded: 'Look at the red ones' }} title="Event health" />)
    expect(screen.getByRole('heading', { name: 'Event health' })).toBeInTheDocument()
    expect(screen.getByText('Look at the red ones')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Run again/ }))
    expect(onRun).toHaveBeenCalledTimes(1)
  })

  it('has no run button when there is nothing to run', () => {
    render(<AdminHealthPanel report={REPORT} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('HealthStatusBadge and useHealthCheck', () => {
  it('badges a status', () => {
    render(<HealthStatusBadge status="warning" label="Email" />)
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('the hook gives report, loading and run', async () => {
    let state
    function Probe() { state = useHealthCheck(() => Promise.resolve(REPORT)); return null }
    render(<Probe />)
    await waitFor(() => expect(state.report?.status).toBe('degraded'))
    expect(state.loading).toBe(false)
  })
})
