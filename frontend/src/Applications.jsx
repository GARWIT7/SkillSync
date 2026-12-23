import { useState, useEffect } from 'react'

import {
  BriefcaseBusiness,
  Building2,
  MapPin,
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  CircleCheck,
  CircleX,
  CircleAlert,
  RefreshCw,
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

const statuses = [
  {
    value: 'APPLIED',
    label: 'Applied',
    icon: BriefcaseBusiness,
    color: 'text-application',
    background: 'bg-application-soft',
  },
  {
    value: 'INTERVIEW',
    label: 'Interview',
    icon: CalendarDays,
    color: 'text-interview',
    background: 'bg-interview-soft',
  },
  {
    value: 'SELECTED',
    label: 'Selected',
    icon: CircleCheck,
    color: 'text-success',
    background: 'bg-success-soft',
  },
  {
    value: 'REJECTED',
    label: 'Rejected',
    icon: CircleX,
    color: 'text-danger',
    background: 'bg-danger-soft',
  },
]

const initialForm = {
  company: '',
  position: '',
  location: '',
  status: 'APPLIED',
}

const selectClassName = `
  w-full min-h-11 rounded-control
  border border-carbon-border
  bg-carbon-elevated text-foreground
  px-3 py-2.5 text-sm
  focus:border-brand
  disabled:opacity-50
  disabled:cursor-not-allowed
`

function formatApplication(app) {
  return {
    id: app.id,
    company: app.company_name,
    position: app.job_title,
    location: app.location,
    status: app.status,
  }
}

function Applications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const [updatingId, setUpdatingId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchApplications() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('applications/')

        if (!cancelled) {
          setApplications(
            response.data.map(formatApplication)
          )
        }
      } catch {
        if (!cancelled) {
          setError(
            'Failed to load applications. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchApplications()

    return () => {
      cancelled = true
    }
  }, [retry])

  const isBusy =
    saving || deleting || updatingId !== null

  function openAddModal() {
    setEditingId(null)
    setFormData({ ...initialForm })
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(app) {
    setEditingId(app.id)

    setFormData({
      company: app.company,
      position: app.position,
      location: app.location,
      status: app.status,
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

    const applicationData = {
      company_name: formData.company.trim(),
      job_title: formData.position.trim(),
      location: formData.location.trim(),
      status: formData.status,
    }

    if (
      !applicationData.company_name ||
      !applicationData.job_title ||
      !applicationData.location
    ) {
      setFormError('Please complete all required fields.')
      return
    }

    setSaving(true)
    setFormError('')
    setActionError('')

    try {
      if (editingId !== null) {
        const response = await api.patch(
          `applications/${editingId}/`,
          applicationData
        )

        const updated = formatApplication(response.data)

        setApplications((prev) =>
          prev.map((app) =>
            app.id === editingId ? updated : app
          )
        )
      } else {
        const response = await api.post(
          'applications/',
          applicationData
        )

        setApplications((prev) => [
          formatApplication(response.data),
          ...prev,
        ])
      }

      setFormOpen(false)
      setEditingId(null)
      setFormData({ ...initialForm })
    } catch {
      setFormError(
        'Could not save application. Check your details and try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  function openDeleteModal(app) {
    setDeleteTarget(app)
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
    setActionError('')

    try {
      await api.delete(
        `applications/${deleteTarget.id}/`
      )

      setApplications((prev) =>
        prev.filter(
          (app) => app.id !== deleteTarget.id
        )
      )

      setDeleteTarget(null)
    } catch {
      setDeleteError(
        'Could not delete application. Please try again.'
      )
    } finally {
      setDeleting(false)
    }
  }

  async function handleStatusChange(id, newStatus) {
    if (isBusy) return

    setUpdatingId(id)
    setActionError('')

    try {
      const response = await api.patch(
        `applications/${id}/`,
        { status: newStatus }
      )

      setApplications((prev) =>
        prev.map((app) =>
          app.id === id
            ? {
                ...app,
                status: response.data.status,
              }
            : app
        )
      )
    } catch {
      setActionError(
        'Could not update application status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const normalizedSearch =
    searchTerm.trim().toLowerCase()

  const filteredApplications = applications.filter(
    (app) => {
      const matchesSearch =
        app.company.toLowerCase().includes(normalizedSearch) ||
        app.position.toLowerCase().includes(normalizedSearch)

      const matchesStatus =
        statusFilter === 'ALL' ||
        app.status === statusFilter

      return matchesSearch && matchesStatus
    }
  )

  function clearFilters() {
    setSearchTerm('')
    setStatusFilter('ALL')
  }

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="Applications"
        description="Manage and track your career opportunities."
        icon={BriefcaseBusiness}
        variant="application"
        actions={
          <Button
            onClick={openAddModal}
            disabled={loading || Boolean(error) || isBusy}
          >
            <Plus size={19} aria-hidden="true" />
            Add Application
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner
          fullPage
          variant="application"
          message="Loading applications..."
        />
      ) : error ? (
        <Card padding="lg">
          <EmptyState
            icon={CircleAlert}
            title="Unable to load applications"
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

          {/* Status Summary */}

          <section
            aria-label="Application status summary"
            className="grid grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {statuses.map((item) => {
              const Icon = item.icon

              const count = applications.filter(
                (app) => app.status === item.value
              ).length

              return (
                <Card
                  key={item.value}
                  padding="md"
                  hover
                >
                  <button
                    type="button"
                    onClick={() =>
                      setStatusFilter((prev) =>
                        prev === item.value
                          ? 'ALL'
                          : item.value
                      )
                    }
                    aria-pressed={
                      statusFilter === item.value
                    }
                    className="w-full text-left rounded-control"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm text-foreground-muted">
                        {item.label}
                      </p>

                      <div className={`size-9 rounded-lg flex items-center justify-center ${item.background} ${item.color}`}>
                        <Icon
                          size={19}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                      {count}
                    </p>

                    <p className="mt-2 text-xs text-foreground-muted">
                      {statusFilter === item.value
                        ? 'Filter active'
                        : 'View applications'}
                    </p>
                  </button>
                </Card>
              )
            })}
          </section>

          {/* Action Error */}

          {actionError && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-control border border-danger/30 bg-danger-soft text-danger p-4 text-sm"
            >
              <CircleAlert
                size={19}
                className="shrink-0"
                aria-hidden="true"
              />
              {actionError}
            </div>
          )}

          {/* Application List */}

          <Card padding="lg">

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-semibold">
                  Your Applications
                </h2>

                <p className="text-sm text-foreground-muted mt-1">
                  Showing {filteredApplications.length} of{' '}
                  {applications.length} applications
                </p>
              </div>

              <Badge variant="info">
                {applications.length} Total
              </Badge>
            </div>

            {/* Search and Filters */}

            <div className="flex flex-col sm:flex-row gap-3 mb-6">

              <Input
                icon={Search}
                placeholder="Search company or job title..."
                aria-label="Search applications"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                containerClassName="flex-1 min-w-0"
              />

              <div className="sm:w-44 shrink-0">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                  className={selectClassName}
                >
                  <option value="ALL">
                    All Statuses
                  </option>

                  {statuses.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {(searchTerm || statusFilter !== 'ALL') && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>

            {/* Empty State */}

            {filteredApplications.length === 0 ? (
              <EmptyState
                icon={
                  applications.length === 0
                    ? BriefcaseBusiness
                    : Search
                }
                variant="application"
                title={
                  applications.length === 0
                    ? 'No applications yet'
                    : 'No matching applications'
                }
                description={
                  applications.length === 0
                    ? 'Add your first job application to start tracking your career journey.'
                    : 'Try changing your search or clearing the filters.'
                }
                actionLabel={
                  applications.length === 0
                    ? 'Add Application'
                    : 'Clear filters'
                }
                onAction={
                  applications.length === 0
                    ? openAddModal
                    : clearFilters
                }
              />
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full min-w-[760px] text-left text-sm">

                  <thead>
                    <tr className="border-b border-carbon-border text-foreground-muted">
                      {[
                        'Company',
                        'Position',
                        'Location',
                        'Status',
                        'Actions',
                      ].map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="py-3 pr-4 font-medium"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredApplications.map((app) => (
                      <tr
                        key={app.id}
                        className="border-b border-carbon-border last:border-0 hover:bg-carbon-elevated/40 transition-colors"
                      >
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">

                            <div className="size-10 rounded-lg bg-carbon-elevated border border-carbon-border flex items-center justify-center font-semibold text-foreground shrink-0">
                              {app.company
                                ?.charAt(0)
                                .toUpperCase() || '?'}
                            </div>

                            <span className="font-semibold">
                              {app.company}
                            </span>
                          </div>
                        </td>

                        <td className="py-4 pr-4 text-foreground-muted">
                          {app.position}
                        </td>

                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-2 text-foreground-muted">
                            <MapPin
                              size={15}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                            {app.location}
                          </div>
                        </td>

                        <td className="py-4 pr-4">
                          <div className="space-y-2">
                            <Badge
                              status={app.status}
                              dot
                            />

                            <select
                              aria-label={`Change status for ${app.company}`}
                              value={app.status}
                              disabled={isBusy}
                              onChange={(e) =>
                                handleStatusChange(
                                  app.id,
                                  e.target.value
                                )
                              }
                              className="w-full min-w-28 rounded-control border border-carbon-border bg-carbon-elevated text-foreground-muted text-xs p-2 disabled:opacity-50"
                            >
                              {statuses.map((item) => (
                                <option
                                  key={item.value}
                                  value={item.value}
                                >
                                  {item.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>

                        <td className="py-4">
                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                openEditModal(app)
                              }
                              aria-label={`Edit ${app.company} application`}
                              title="Edit application"
                              className="p-2.5 rounded-control bg-carbon-elevated text-foreground-muted hover:text-application hover:bg-application-soft transition-colors disabled:opacity-50"
                            >
                              <Pencil
                                size={17}
                                aria-hidden="true"
                              />
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                openDeleteModal(app)
                              }
                              aria-label={`Delete ${app.company} application`}
                              title="Delete application"
                              className="p-2.5 rounded-control bg-carbon-elevated text-danger hover:bg-danger-soft transition-colors disabled:opacity-50"
                            >
                              <Trash2
                                size={17}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Add / Edit Modal */}

      <Modal
        open={formOpen}
        onClose={closeFormModal}
        title={
          editingId !== null
            ? 'Edit Application'
            : 'Add New Application'
        }
        description="Enter your job application details."
        closeOnBackdrop={!saving}
        closeOnEscape={!saving}
        showCloseButton={!saving}
        size="lg"
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <Input
              label="Company name"
              icon={Building2}
              name="company"
              placeholder="e.g. Google"
              value={formData.company}
              onChange={handleChange}
              disabled={saving}
              required
            />

            <Input
              label="Job position"
              icon={BriefcaseBusiness}
              name="position"
              placeholder="e.g. Backend Developer"
              value={formData.position}
              onChange={handleChange}
              disabled={saving}
              required
            />

            <Input
              label="Location"
              icon={MapPin}
              name="location"
              placeholder="e.g. Bengaluru or Remote"
              value={formData.location}
              onChange={handleChange}
              disabled={saving}
              required
            />

            <div>
              <label
                htmlFor="application-status"
                className="block text-sm font-medium mb-2"
              >
                Application status
              </label>

              <select
                id="application-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={saving}
                className={selectClassName}
              >
                {statuses.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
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
                ? 'Update Application'
                : 'Add Application'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        title="Delete Application"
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
              <Trash2
                size={17}
                aria-hidden="true"
              />
              Delete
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
            Are you sure you want to delete your application
            for{' '}
            <strong className="text-foreground">
              {deleteTarget?.position}
            </strong>
            {' '}at{' '}
            <strong className="text-foreground">
              {deleteTarget?.company}
            </strong>
            ? This action cannot be undone.
          </p>

          <p className="text-xs text-foreground-muted">
            Interviews linked to this application may also
            be removed.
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

export default Applications