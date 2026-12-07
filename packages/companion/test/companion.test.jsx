import { render, screen, fireEvent, within, act } from '@testing-library/react'
import { CompanionPage, NowNext, TaskList, QuickActions, InfoCentre, Notices, getLiveStatus, tasksOverLimit, MAX_STEPS } from '../dist/index.js'
import { Calendar, MapPin } from 'lucide-react'

// GenAlpha, 7 Dec: "the concept of NAOA's live invite … the landing page for authorised users,
// allowing users to complete tasks in not more than 3 steps … reused across projects".

const at = (h, m = 0) => new Date(2026, 11, 13, h, m)
const day = [
  { id: 1, title: 'Check-in', start: at(9, 15), end: at(9, 30), location: 'Sarit Expo Centre' },
  { id: 2, title: 'Meet your team', start: at(9, 30), end: at(10, 0) },
  { id: 3, title: 'Pitches', start: at(16, 45), end: at(17, 30), location: 'Toto Tank' },
]

describe('getLiveStatus', () => {
  it('finds now, next and the minutes left', () => {
    const s = getLiveStatus(day, at(9, 40))
    expect(s.state).toBe('live')
    expect(s.current.title).toBe('Meet your team')
    expect(s.next.title).toBe('Pitches')
    expect(s.minutesLeft).toBe(20)
  })

  it('reads before, between, after and none, and an item marked current wins', () => {
    expect(getLiveStatus(day, at(8)).state).toBe('before')
    expect(getLiveStatus(day, at(8)).next.title).toBe('Check-in')
    expect(getLiveStatus(day, at(12)).state).toBe('between')
    expect(getLiveStatus(day, at(18)).state).toBe('after')
    expect(getLiveStatus([], at(8)).state).toBe('none')
    expect(getLiveStatus([{ ...day[2], current: true }, day[0]], at(8)).current.title).toBe('Pitches')
    expect(getLiveStatus([{ title: 'x', start: '2026-12-13T09:00:00' }], new Date('2026-12-12T00:00:00')).state).toBe('before')
  })
})

describe('NowNext', () => {
  it('shows what is happening, the minutes left and what is next, politely announced', () => {
    render(<NowNext status={{ state: 'live', current: { title: 'Build your deck', location: 'Hall B' }, next: { title: 'Pitches' }, minutesLeft: 12 }} notice="Pitches start at 16:45" />)
    const region = screen.getByRole('region', { name: 'Now and next' })
    expect(within(region).getByText('Build your deck')).toBeInTheDocument()
    expect(within(region).getByText('12 min left')).toBeInTheDocument()
    expect(within(region).getByText('Pitches')).toBeInTheDocument()
    expect(within(region).getByText('Pitches start at 16:45')).toBeInTheDocument()
    expect(region.querySelector('[aria-live="polite"]')).not.toBeNull()
  })

  it('says so when there is no programme yet', () => {
    render(<NowNext items={[]} emptyText="Nothing yet" />)
    expect(screen.getByText('Nothing yet')).toBeInTheDocument()
  })
})

describe('TaskList', () => {
  const tasks = [
    { id: 'clear', label: 'Clear 3 adults', count: 3, href: '/admin/registrations?view=adults', steps: 2 },
    { id: 'draw', label: 'Run the team draw', onClick: vi.fn(), steps: ['Open the draw', 'Run it', 'Confirm'] },
    { id: 'brief', label: 'Read the briefing', done: true },
  ]

  it('gives each open task one link or button, with its count, and lists done ones apart', () => {
    render(<TaskList tasks={tasks} />)
    expect(screen.getByRole('link', { name: /Clear 3 adults/ })).toHaveAttribute('href', '/admin/registrations?view=adults')
    expect(within(screen.getByRole('link', { name: /Clear 3 adults/ })).getByText('3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Run the team draw/ }))
    expect(tasks[1].onClick).toHaveBeenCalled()
    expect(within(screen.getByRole('list', { name: 'Done' })).getByText('Read the briefing')).toBeInTheDocument()
    expect(screen.getByText('2 to do')).toBeInTheDocument()
  })

  it("uses the link component it is given (Inertia's Link)", () => {
    const Link = ({ href, children, className }) => <a data-router href={href} className={className}>{children}</a>
    render(<TaskList tasks={tasks} linkAs={Link} />)
    expect(screen.getByRole('link', { name: /Clear 3 adults/ })).toHaveAttribute('data-router')
  })

  it('holds tasks to three steps: tasksOverLimit names the ones over, and development warns', () => {
    expect(MAX_STEPS).toBe(3)
    const long = { id: 'long', label: 'Export, unzip, sort and upload', steps: 4 }
    expect(tasksOverLimit([...tasks, long])).toEqual([long])
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<TaskList tasks={[long]} />)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('takes 4 steps'))
    warn.mockRestore()
  })

  it('says when there is nothing to do', () => {
    render(<TaskList tasks={[]} />)
    expect(screen.getByText("You're all caught up.")).toBeInTheDocument()
  })
})

describe('QuickActions', () => {
  const actions = [
    { id: 'map', label: 'Venue map', icon: MapPin, content: <p>Hall B is upstairs</p> },
    { id: 'programme', label: 'Programme', icon: Calendar, render: () => <p>09:30 start</p> },
    { id: 'pass', label: 'My pass', href: '/account' },
  ]

  it('opens one shared dialog on the chosen tab, switches tabs inside it, and links the rest', () => {
    render(<QuickActions actions={actions} />)
    expect(screen.getByRole('navigation', { name: 'Quick actions' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /My pass/ })).toHaveAttribute('href', '/account')
    fireEvent.click(screen.getByRole('button', { name: /Venue map/ }))
    const dialog = screen.getByRole('dialog', { name: 'Quick actions' })
    expect(within(dialog).getByText('Hall B is upstairs')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('tab', { name: /Programme/ }))
    expect(within(dialog).getByText('09:30 start')).toBeInTheDocument()
    expect(within(dialog).queryByRole('tab', { name: /My pass/ })).toBeNull()
  })
})

describe('Notices', () => {
  const notices = [
    { id: 2, title: 'Pitches in 10 minutes', body: 'Toto Tank, Cherengani Hall', urgent: true, at: '16:35' },
    { id: 1, title: 'Lunch is served', at: '13:00' },
  ]
  beforeEach(() => localStorage.clear())

  it('marks notices read, remembers it, and has nothing to reply with', () => {
    const { unmount } = render(<Notices notices={notices} />)
    expect(screen.getAllByText('New')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Mark as read: Lunch is served' }))
    expect(screen.getAllByText('New')).toHaveLength(1)
    expect(screen.queryByRole('textbox')).toBeNull()
    unmount()
    render(<Notices notices={notices} />)
    expect(screen.getAllByText('New')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: /Mark all as read/ }))
    expect(screen.queryByText('New')).toBeNull()
  })
})

describe('InfoCentre', () => {
  it('opens sections in place and searches titles, text and questions', () => {
    const sections = [
      { id: 'venue', title: 'Venue', body: <p>Sarit Expo Centre, Westlands</p>, text: 'Sarit Expo Centre Westlands parking' },
      { id: 'rules', title: 'The rules', body: 'Codes, never names. No photos of teens.' },
      { id: 'safe', title: 'Safeguarding contact', body: 'The Safeguarding Lead, at the help desk' },
    ]
    const faqs = [{ q: 'Where do I park?', a: 'Basement, level B1' }, { q: 'Is there Wi-Fi?', a: 'Yes' }]
    render(<InfoCentre sections={sections} faqs={faqs} />)
    expect(screen.getByRole('region', { name: 'Information centre' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the information' }), { target: { value: 'park' } })
    expect(screen.getByText('Venue')).toBeInTheDocument()
    expect(screen.getByText('Where do I park?')).toBeInTheDocument()
    expect(screen.queryByText('The rules')).toBeNull()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } })
    expect(screen.getByText('Nothing matches "zzz".')).toBeInTheDocument()
  })

  it('has no search for a short list', () => {
    render(<InfoCentre sections={[{ id: 'a', title: 'A', body: 'a' }]} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })
})

describe('CompanionPage', () => {
  it('reads in the phone order: now and next, tasks, quick actions, notices, information', () => {
    render(
      <CompanionPage
        title="My day"
        info={<InfoCentre sections={[]} />}
        notices={<Notices notices={[]} />}
        quickActions={<QuickActions actions={[]} />}
        tasks={<TaskList tasks={[]} />}
        nowNext={<NowNext items={[]} />}
      />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'My day' })).toBeInTheDocument()
    const order = [...document.querySelectorAll('[data-companion]')].map((el) => el.dataset.companion)
    expect(order).toEqual(['now-next', 'tasks', 'quick-actions', 'notices', 'info'])
  })

  it('leaves out blocks it is not given', () => {
    render(<CompanionPage tasks={<TaskList tasks={[]} />} />)
    expect(document.querySelectorAll('[data-companion]')).toHaveLength(1)
  })
})

describe('bare blocks (inside a shared section card that has the title)', () => {
  it('drop their own frame and heading, keep their actions, and a framed block is unchanged', () => {
    const notices = [{ id: 9, title: 'Lunch is served' }]
    localStorage.clear()
    const { container, unmount } = render(
      <>
        <TaskList bare tasks={[{ id: 'a', label: 'Clear adults', href: '/x', count: 2 }]} />
        <Notices bare notices={notices} />
        <NowNext bare items={[]} />
        <InfoCentre bare sections={[{ id: 'v', title: 'Venue', body: 'Hall B' }]} />
      </>,
    )
    expect(screen.queryAllByRole('heading')).toHaveLength(0)
    expect(screen.queryAllByRole('region')).toHaveLength(0)
    expect(container.querySelectorAll('[data-companion]')).toHaveLength(4)
    expect(screen.getByRole('link', { name: /Clear adults/ })).toBeInTheDocument()
    expect(screen.getByText('1 to do')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mark all as read/ })).toBeInTheDocument()
    unmount()
    render(<TaskList tasks={[]} />)
    expect(screen.getByRole('region', { name: 'My tasks' })).toHaveClass('rounded-2xl')
  })
})
