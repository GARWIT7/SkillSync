import { useState, useEffect } from 'react'

import {
  CalendarDays,
  CalendarClock,
  Clock,
  History,
  Plus,
  Pencil,
  Trash2,
  Video,
  Phone,
  MapPin,
  Search,
  CircleAlert,
  RefreshCw,
  NotebookPen,
} from 'lucide-react'

import api from './api/axios'

import Card from './components/ui/Card'
import Button from './components/ui/Button'
import Badge from './components/ui/Badge'
import Input from './components/ui/Input'
import Modal from './components/ui/Modal'
import PageHeader from './components/ui/PageHeader'
import EmptyState from './components/ui/EmptyState'
import LoadingSpinner from './components/ui/LoadingSpinner'

const interviewTypes = [
  {
    value: 'ONLINE',
    label: 'Online',
    icon: Video,
    color: 'text-application',
    background: 'bg-application-soft',
  },
  {
    value: 'OFFLINE',
    label: 'Offline',
    icon: MapPin,
    color: 'text-interview',
    background: 'bg-interview-soft',
  },
  {
    value: 'PHONE',
    label: 'Phone',
    icon: Phone,
    color: 'text-skill',
    background: 'bg-skill-soft',
  },
]

const initialForm = {
  application: '',
  interviewDate: '',
  interviewType: 'ONLINE',
  notes: '',
}

const controlClassName = `
  w-full min-h-11 rounded-control
  border border-carbon-border
  bg-carbon-elevated text-foreground
  px-3 py-2.5 text-sm
  focus:border-brand
  disabled:opacity-50
`

function toLocalDateTime(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const localDate = new Date(
    date.getTime() -
    date.getTimezoneOffset() * 60000
  )

  return localDate.toISOString().slice(0, 16)
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(
    undefined,
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  )
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString(
    undefined,
    {
      hour: 'numeric',
      minute: '2-digit',
    }
  )
}

function Interviews() {
  const [interviews, setInterviews] = useState([])
  const [applications, setApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const [searchTerm, setSearchTerm] = useState('')
  const [timeFilter, setTimeFilter] = useState('ALL')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const [now, setNow] = useState(() => Date.now())

  const isBusy = saving || deleting

  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Fetch interview data
  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      setLoading(true)
      setError('')

      try {
        const [
          interviewsResponse,
          applicationsResponse,
        ] = await Promise.all([
          api.get('interviews/'),
          api.get('applications/'),
        ])

        if (!cancelled) {
          setInterviews(interviewsResponse.data)
          setApplications(applicationsResponse.data)
        }
      } catch {
        if (!cancelled) {
          setError(
            'Failed to load interview data. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchData()

    return () => {
      cancelled = true
    }
  }, [retry])

  function getApplication(id) {
    return applications.find(
      (app) => Number(app.id) === Number(id)
    )
  }

  function openAddModal() {
    setEditingId(null)
    setFormData({ ...initialForm })
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(interview) {
    setEditingId(interview.id)

    setFormData({
      application: String(interview.application),
      interviewDate: toLocalDateTime(
        interview.interview_date
      ),
      interviewType: interview.interview_type,
      notes: interview.notes || '',
    })

    setFormError('')
    setFormOpen(true)
  }

  function closeFormModal() {
    if (saving) return

    setFormOpen(false)
    setEditingId(null)
    setFormData({ ...initialForm })
    setFormError('')
  }

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (isBusy) return

    if (!formData.application) {
      setFormError('Please select an application.')
      return
    }

    const date = new Date(formData.interviewDate)

    if (Number.isNaN(date.getTime())) {
      setFormError('Please select a valid date and time.')
      return
    }

    const interviewData = {
      application: Number(formData.application),
      interview_date: date.toISOString(),
      interview_type: formData.interviewType,
      notes: formData.notes.trim(),
    }

    setSaving(true)
    setFormError('')

    try {
      if (editingId !== null) {
        const response = await api.patch(
          `interviews/${editingId}/`,
          interviewData
        )

        setInterviews((prev) =>
          prev.map((interview) =>
            interview.id === editingId
              ? response.data
              : interview
          )
        )
      } else {
        const response = await api.post(
          'interviews/',
          interviewData
        )

        setInterviews((prev) => [
          ...prev,
          response.data,
        ])
      }

      setFormOpen(false)
      setEditingId(null)
      setFormData({ ...initialForm })
    } catch {
      setFormError(
        'Could not save interview. Check your details and try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  function openDeleteModal(interview) {
    setDeleteTarget(interview)
    setDeleteError('')
  }

  function closeDeleteModal() {
    if (deleting) return

    setDeleteTarget(null)
    setDeleteError('')
  }

  async function handleDelete() {
    if (!deleteTarget || isBusy) return

    setDeleting(true)
    setDeleteError('')

    try {
      await api.delete(
        `interviews/${deleteTarget.id}/`
      )

      setInterviews((prev) =>
        prev.filter(
          (interview) =>
            interview.id !== deleteTarget.id
        )
      )

      setDeleteTarget(null)
    } catch {
      setDeleteError(
        'Could not delete interview. Please try again.'
      )
    } finally {
      setDeleting(false)
    }
  }

  

  const upcomingInterviews = interviews
    .filter(
      (interview) =>
        new Date(interview.interview_date).getTime() >= now
    )
    .sort(
      (a, b) =>
        new Date(a.interview_date) -
        new Date(b.interview_date)
    )

  const pastInterviews = interviews
    .filter(
      (interview) =>
        new Date(interview.interview_date).getTime() < now
    )
    .sort(
      (a, b) =>
        new Date(b.interview_date) -
        new Date(a.interview_date)
    )

  const nextInterview = upcomingInterviews[0]

  const nextApplication = nextInterview
    ? getApplication(nextInterview.application)
    : null

  const summaryCards = [
    {
      value: 'ALL',
      label: 'Total Interviews',
      count: interviews.length,
      icon: CalendarDays,
      color: 'text-interview',
      background: 'bg-interview-soft',
    },
    {
      value: 'UPCOMING',
      label: 'Upcoming',
      count: upcomingInterviews.length,
      icon: Clock,
      color: 'text-application',
      background: 'bg-application-soft',
    },
    {
      value: 'PAST',
      label: 'Past Interviews',
      count: pastInterviews.length,
      icon: History,
      color: 'text-foreground-muted',
      background: 'bg-carbon-elevated',
    },
  ]

  const sortedInterviews = [
    ...upcomingInterviews,
    ...pastInterviews,
  ]

  const filteredInterviews = sortedInterviews.filter(
    (interview) => {
      const app = getApplication(interview.application)

      const search = searchTerm.trim().toLowerCase()

      const matchesSearch =
        (app?.company_name || '')
          .toLowerCase()
          .includes(search) ||
        (app?.job_title || '')
          .toLowerCase()
          .includes(search)

      const isUpcoming =
        new Date(interview.interview_date).getTime() >= now

      const matchesTime =
        timeFilter === 'ALL' ||
        (timeFilter === 'UPCOMING' && isUpcoming) ||
        (timeFilter === 'PAST' && !isUpcoming)

      return matchesSearch && matchesTime
    }
  )

  function clearFilters() {
    setSearchTerm('')
    setTimeFilter('ALL')
  }

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="My Interviews"
        description="Schedule, organize and prepare for your next opportunity."
        icon={CalendarDays}
        variant="interview"
        actions={
          <Button
            onClick={openAddModal}
            disabled={
              loading ||
              Boolean(error) ||
              isBusy ||
              applications.length === 0
            }
          >
            <Plus size={19} aria-hidden="true" />
            Schedule Interview
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner
          fullPage
          variant="interview"
          message="Loading interviews..."
        />
      ) : error ? (
        <Card padding="lg">
          <EmptyState
            icon={CircleAlert}
            title="Unable to load interviews"
            description={error}
            actionLabel="Try again"
            actionIcon={RefreshCw}
            onAction={() =>
              setRetry((prev) => prev + 1)
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">

          {/* Summary Cards */}

          <section
            aria-label="Interview summary"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {summaryCards.map((item) => {
              const Icon = item.icon

              return (
                <Card
                  key={item.value}
                  padding="lg"
                  hover
                >
                  <button
                    type="button"
                    aria-pressed={
                      timeFilter === item.value
                    }
                    onClick={() =>
                      setTimeFilter(item.value)
                    }
                    className="w-full text-left rounded-control"
                  >
                    <div className="flex items-center justify-between gap-3">

                      <p className="text-sm text-foreground-muted">
                        {item.label}
                      </p>

                      <div className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${item.background} ${item.color}`}>
                        <Icon
                          size={22}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                      {item.count}
                    </p>

                    <p className="mt-2 text-xs text-foreground-muted">
                      {timeFilter === item.value
                        ? 'Filter active'
                        : 'View interviews'}
                    </p>
                  </button>
                </Card>
              )
            })}
          </section>

          {/* Next Interview */}

          {nextInterview && (
            <Card
              padding="lg"
              className="relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute -top-20 -right-20 size-64 rounded-full bg-interview/5 blur-3xl pointer-events-none"
              />

              <div className="relative">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="flex items-center gap-2 text-interview">
                    <CalendarClock
                      size={20}
                      aria-hidden="true"
                    />

                    <span className="text-xs font-semibold tracking-widest uppercase">
                      Next Interview
                    </span>
                  </div>

                  <Badge variant="warning" dot>
                    Upcoming
                  </Badge>
                </div>

                <h2 className="mt-5 text-2xl font-bold break-words">
                  {nextApplication?.company_name ||
                    `Application #${nextInterview.application}`}
                </h2>

                <p className="mt-2 text-foreground-muted">
                  {nextApplication?.job_title ||
                    'Position unavailable'}
                </p>

                <div className="mt-6 flex flex-wrap gap-5">

                  <div className="flex items-center gap-2 text-sm">
                    <CalendarDays
                      size={18}
                      className="text-interview"
                      aria-hidden="true"
                    />
                    {formatDate(
                      nextInterview.interview_date
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Clock
                      size={18}
                      className="text-interview"
                      aria-hidden="true"
                    />
                    {formatTime(
                      nextInterview.interview_date
                    )}
                  </div>

                  <Badge variant="info">
                    {
                      interviewTypes.find(
                        (type) =>
                          type.value ===
                          nextInterview.interview_type
                      )?.label ||
                      nextInterview.interview_type
                    }
                  </Badge>
                </div>
              </div>
            </Card>
          )}

          {/* No Applications Warning */}

          {applications.length === 0 && (
            <div className="flex items-start gap-3 rounded-control bg-interview-soft text-interview p-4 text-sm">
              <CircleAlert
                size={20}
                className="shrink-0"
                aria-hidden="true"
              />

              <p>
                Add a job application from the Applications
                page before scheduling an interview.
              </p>
            </div>
          )}

          {/* Interview Collection */}

          <Card padding="lg">

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-semibold">
                  Interview Schedule
                </h2>

                <p className="mt-1 text-sm text-foreground-muted">
                  Showing {filteredInterviews.length} of{' '}
                  {interviews.length} interviews
                </p>
              </div>

              <Badge variant="warning">
                {interviews.length} Total
              </Badge>
            </div>

            {/* Search */}

            <div className="flex flex-col lg:flex-row gap-3 mb-6">

              <Input
                icon={Search}
                placeholder="Search company or position..."
                aria-label="Search interviews"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                containerClassName="flex-1 min-w-0"
              />

              <div className="flex flex-wrap gap-2">

                {[
                  { value: 'ALL', label: 'All' },
                  {
                    value: 'UPCOMING',
                    label: 'Upcoming',
                  },
                  { value: 'PAST', label: 'Past' },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={
                      timeFilter === filter.value
                    }
                    onClick={() =>
                      setTimeFilter(filter.value)
                    }
                    className={`rounded-control px-4 py-2.5 text-sm font-medium transition-colors ${
                      timeFilter === filter.value
                        ? 'bg-interview-soft text-interview'
                        : 'bg-carbon-elevated text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredInterviews.length === 0 ? (
              <EmptyState
                icon={
                  interviews.length === 0
                    ? CalendarDays
                    : Search
                }
                variant="interview"
                title={
                  interviews.length === 0
                    ? 'No interviews scheduled'
                    : 'No matching interviews'
                }
                description={
                  interviews.length === 0
                    ? 'Schedule your next interview to stay organized.'
                    : 'Try changing your search or filters.'
                }
                actionLabel={
                  interviews.length === 0
                    ? applications.length > 0
                      ? 'Schedule Interview'
                      : undefined
                    : 'Clear filters'
                }
                onAction={
                  interviews.length === 0
                    ? openAddModal
                    : clearFilters
                }
              />
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

                {filteredInterviews.map((interview) => {
                  const app = getApplication(
                    interview.application
                  )

                  const date = new Date(
                    interview.interview_date
                  )

                  const isUpcoming =
                    date.getTime() >= now

                  const type =
                    interviewTypes.find(
                      (item) =>
                        item.value ===
                        interview.interview_type
                    ) || interviewTypes[0]

                  const TypeIcon = type.icon

                  return (
                    <Card
                      key={interview.id}
                      variant="elevated"
                      padding="md"
                    >
                      <div className="flex items-start gap-4">

                        {/* Calendar Date */}

                        <div className="size-16 rounded-xl bg-interview-soft text-interview flex flex-col items-center justify-center shrink-0">

                          <span className="text-2xl font-bold leading-none">
                            {date.getDate()}
                          </span>

                          <span className="mt-1 text-xs font-semibold uppercase">
                            {date.toLocaleDateString(
                              undefined,
                              { month: 'short' }
                            )}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">

                          <h3 className="font-semibold text-base break-words">
                            {app?.company_name ||
                              `Application #${interview.application}`}
                          </h3>

                          <p className="mt-1 text-sm text-foreground-muted break-words">
                            {app?.job_title ||
                              'Position unavailable'}
                          </p>

                          <div className="mt-3">
                            <Badge
                              variant={
                                isUpcoming
                                  ? 'warning'
                                  : 'neutral'
                              }
                              dot
                            >
                              {isUpcoming
                                ? 'Upcoming'
                                : 'Past'}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Interview Details */}

                      <div className="mt-5 space-y-3">

                        <div className="flex items-center gap-2 text-sm text-foreground-muted">
                          <CalendarDays
                            size={16}
                            className="text-interview shrink-0"
                            aria-hidden="true"
                          />
                          {formatDate(
                            interview.interview_date
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-foreground-muted">
                          <Clock
                            size={16}
                            className="text-interview shrink-0"
                            aria-hidden="true"
                          />
                          {formatTime(
                            interview.interview_date
                          )}
                        </div>

                        <div className={`inline-flex items-center gap-2 rounded-control px-3 py-2 text-xs font-medium ${type.background} ${type.color}`}>
                          <TypeIcon
                            size={15}
                            aria-hidden="true"
                          />
                          {type.label}
                        </div>
                      </div>

                      {/* Notes */}

                      <div className="mt-5 rounded-control border border-carbon-border bg-carbon-card p-3">

                        <div className="flex items-center gap-2 text-xs font-medium text-foreground-muted">
                          <NotebookPen
                            size={15}
                            aria-hidden="true"
                          />
                          Interview Notes
                        </div>

                        <p className="mt-2 text-sm text-foreground-muted whitespace-pre-wrap break-words">
                          {interview.notes ||
                            'No notes added.'}
                        </p>
                      </div>

                      {/* Actions */}

                      <div className="mt-5 flex flex-wrap gap-2 border-t border-carbon-border pt-4">

                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            openEditModal(interview)
                          }
                        >
                          <Pencil
                            size={15}
                            aria-hidden="true"
                          />
                          Edit
                        </Button>

                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isBusy}
                          onClick={() =>
                            openDeleteModal(interview)
                          }
                        >
                          <Trash2
                            size={15}
                            aria-hidden="true"
                          />
                          Delete
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Schedule / Edit Modal */}

      <Modal
        open={formOpen}
        onClose={closeFormModal}
        title={
          editingId !== null
            ? 'Edit Interview'
            : 'Schedule Interview'
        }
        description="Manage your interview details and preparation notes."
        size="lg"
        closeOnBackdrop={!saving}
        closeOnEscape={!saving}
        showCloseButton={!saving}
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>
            <label
              htmlFor="interview-application"
              className="block mb-2 text-sm font-medium"
            >
              Select application
            </label>

            <select
              id="interview-application"
              name="application"
              value={formData.application}
              onChange={handleChange}
              disabled={saving}
              required
              className={controlClassName}
            >
              <option value="">
                Choose an application
              </option>

              {applications.map((app) => (
                <option
                  key={app.id}
                  value={app.id}
                >
                  {app.company_name} - {app.job_title}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Interview date and time"
            name="interviewDate"
            type="datetime-local"
            value={formData.interviewDate}
            onChange={handleChange}
            helperText="Times are displayed in your local time zone."
            disabled={saving}
            required
          />

          {/* Interview Type */}

          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              Interview type
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {interviewTypes.map((type) => {
                const Icon = type.icon

                return (
                  <label
                    key={type.value}
                    className={`flex flex-col items-center gap-3 p-4 rounded-control border cursor-pointer transition-colors ${
                      formData.interviewType === type.value
                        ? 'border-brand bg-brand-soft'
                        : 'border-carbon-border bg-carbon-elevated'
                    }`}
                  >
                    <div className={`size-11 rounded-xl flex items-center justify-center ${type.background} ${type.color}`}>
                      <Icon
                        size={22}
                        aria-hidden="true"
                      />
                    </div>

                    <span className="text-sm font-medium">
                      {type.label}
                    </span>

                    <input
                      type="radio"
                      name="interviewType"
                      value={type.value}
                      checked={
                        formData.interviewType ===
                        type.value
                      }
                      onChange={handleChange}
                      disabled={saving}
                      className="size-4 accent-brand"
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

          {/* Notes */}

          <div>
            <label
              htmlFor="interview-notes"
              className="block mb-2 text-sm font-medium"
            >
              Interview notes
            </label>

            <textarea
              id="interview-notes"
              name="notes"
              rows={4}
              placeholder="Preparation topics, meeting details or important instructions..."
              value={formData.notes}
              onChange={handleChange}
              disabled={saving}
              className={`${controlClassName} resize-y`}
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-control bg-danger-soft text-danger p-3 text-sm"
            >
              {formError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-carbon-border">

            <Button
              variant="secondary"
              onClick={closeFormModal}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={saving}
              loadingText="Saving..."
            >
              {editingId !== null
                ? 'Update Interview'
                : 'Schedule Interview'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        title="Delete Interview"
        size="sm"
        closeOnBackdrop={!deleting}
        closeOnEscape={!deleting}
        showCloseButton={!deleting}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={deleting}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              loadingText="Deleting..."
            >
              Delete Interview
            </Button>
          </>
        }
      >
        <div className="space-y-4">

          <div className="size-14 rounded-xl bg-danger-soft text-danger flex items-center justify-center">
            <Trash2
              size={27}
              aria-hidden="true"
            />
          </div>

          <p className="text-sm text-foreground-muted leading-relaxed">
            Are you sure you want to delete this interview
            {deleteTarget && (
              <>
                {' '}with{' '}
                <strong className="text-foreground">
                  {
                    getApplication(
                      deleteTarget.application
                    )?.company_name ||
                    'this company'
                  }
                </strong>
              </>
            )}
            ? This action cannot be undone.
          </p>

          {deleteError && (
            <p
              role="alert"
              className="text-sm text-danger"
            >
              {deleteError}
            </p>
          )}
        </div>
      </Modal>
    </div>
  )
}

export default Interviews