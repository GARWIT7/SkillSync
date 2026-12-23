import { useState, useEffect } from 'react'

import {
  Layers,
  Plus,
  Search,
  Pencil,
  Trash2,
  Code2,
  Sprout,
  TrendingUp,
  Award,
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

const levels = [
  {
    value: 'BEGINNER',
    label: 'Beginner',
    icon: Sprout,
    color: 'text-application',
    background: 'bg-application-soft',
    bar: 'bg-application',
  },
  {
    value: 'INTERMEDIATE',
    label: 'Intermediate',
    icon: TrendingUp,
    color: 'text-interview',
    background: 'bg-interview-soft',
    bar: 'bg-interview',
  },
  {
    value: 'ADVANCED',
    label: 'Advanced',
    icon: Award,
    color: 'text-success',
    background: 'bg-success-soft',
    bar: 'bg-success',
  },
]

const selectClassName = `
  w-full min-h-11 rounded-control
  border border-carbon-border
  bg-carbon-elevated text-foreground
  px-3 py-2.5 text-sm
  focus:border-brand
  disabled:opacity-50
`

function Skills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState('ALL')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [skillName, setSkillName] = useState('')
  const [proficiency, setProficiency] = useState('BEGINNER')

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const isBusy = saving || deleting

  useEffect(() => {
    let cancelled = false

    async function fetchSkills() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('skills/')

        if (!cancelled) {
          setSkills(response.data)
        }
      } catch {
        if (!cancelled) {
          setError(
            'Failed to load skills. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchSkills()

    return () => {
      cancelled = true
    }
  }, [retry])

  function openAddModal() {
    setEditingId(null)
    setSkillName('')
    setProficiency('BEGINNER')
    setFormError('')
    setFormOpen(true)
  }

  function openEditModal(skill) {
    setEditingId(skill.id)
    setSkillName(skill.skill_name)
    setProficiency(skill.proficiency)
    setFormError('')
    setFormOpen(true)
  }

  function closeFormModal() {
    if (saving) return

    setFormOpen(false)
    setEditingId(null)
    setSkillName('')
    setProficiency('BEGINNER')
    setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (isBusy) return

    const normalizedName = skillName
      .trim()
      .replace(/\s+/g, ' ')

    if (!normalizedName) {
      setFormError('Please enter a skill name.')
      return
    }

    if (normalizedName.length > 100) {
      setFormError(
        'Skill name cannot exceed 100 characters.'
      )
      return
    }

    if (
      editingId === null &&
      skills.some(
        (skill) =>
          skill.skill_name.toLowerCase() ===
          normalizedName.toLowerCase()
      )
    ) {
      setFormError('This skill already exists.')
      return
    }

    setSaving(true)
    setFormError('')

    try {
      if (editingId !== null) {
        const response = await api.patch(
          `skills/${editingId}/`,
          { proficiency }
        )

        setSkills((prev) =>
          prev.map((skill) =>
            skill.id === editingId
              ? response.data
              : skill
          )
        )
      } else {
        const response = await api.post('skills/', {
          skill_name: normalizedName,
          proficiency,
        })

        setSkills((prev) => [
          ...prev,
          response.data,
        ])
      }

      setFormOpen(false)
      setEditingId(null)
      setSkillName('')
      setProficiency('BEGINNER')
    } catch (err) {
      const fieldError =
        err.response?.data?.skill_name

      if (Array.isArray(fieldError)) {
        setFormError(fieldError.join(' '))
      } else if (typeof fieldError === 'string') {
        setFormError(fieldError)
      } else {
        setFormError(
          'Could not save skill. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  function openDeleteModal(skill) {
    setDeleteTarget(skill)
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
      await api.delete(`skills/${deleteTarget.id}/`)

      setSkills((prev) =>
        prev.filter(
          (skill) => skill.id !== deleteTarget.id
        )
      )

      setDeleteTarget(null)
    } catch {
      setDeleteError(
        'Could not delete skill. Please try again.'
      )
    } finally {
      setDeleting(false)
    }
  }

  const totalSkills = skills.length

  const levelData = levels.map((level) => {
    const count = skills.filter(
      (skill) => skill.proficiency === level.value
    ).length

    return {
      ...level,
      count,
      percentage: totalSkills
        ? (count / totalSkills) * 100
        : 0,
    }
  })

  const summaryCards = [
    {
      value: 'ALL',
      label: 'Total Skills',
      count: totalSkills,
      icon: Layers,
      color: 'text-skill',
      background: 'bg-skill-soft',
    },
    ...levelData,
  ]

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch = skill.skill_name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())

    const matchesLevel =
      levelFilter === 'ALL' ||
      skill.proficiency === levelFilter

    return matchesSearch && matchesLevel
  })

  function clearFilters() {
    setSearchTerm('')
    setLevelFilter('ALL')
  }

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="My Skills"
        description="Build and manage your technical expertise."
        icon={Layers}
        variant="skill"
        actions={
          <Button
            onClick={openAddModal}
            disabled={loading || Boolean(error) || isBusy}
          >
            <Plus size={19} aria-hidden="true" />
            Add Skill
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner
          fullPage
          variant="skill"
          message="Loading your skills..."
        />
      ) : error ? (
        <Card padding="lg">
          <EmptyState
            icon={CircleAlert}
            title="Unable to load skills"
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

          {/* Skill Summary */}

          <section
            aria-label="Skill proficiency summary"
            className="grid grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {summaryCards.map((item) => {
              const Icon = item.icon

              return (
                <Card
                  key={item.value}
                  padding="md"
                  hover
                >
                  <button
                    type="button"
                    aria-pressed={
                      levelFilter === item.value
                    }
                    onClick={() =>
                      setLevelFilter((prev) =>
                        prev === item.value
                          ? 'ALL'
                          : item.value
                      )
                    }
                    className="w-full text-left rounded-control"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <p className="text-sm text-foreground-muted">
                        {item.label}
                      </p>

                      <div className={`size-10 rounded-lg flex items-center justify-center ${item.background} ${item.color}`}>
                        <Icon
                          size={20}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                      {item.count}
                    </p>

                    <p className="mt-2 text-xs text-foreground-muted">
                      {levelFilter === item.value
                        ? 'Filter active'
                        : 'View skills'}
                    </p>
                  </button>
                </Card>
              )
            })}
          </section>

          {/* Proficiency Distribution */}

          <Card padding="lg">
            <h2 className="text-lg font-semibold">
              Proficiency Distribution
            </h2>

            <p className="mt-1 text-sm text-foreground-muted">
              Breakdown of your current skill levels.
            </p>

            <div
              aria-hidden="true"
              className="mt-6 flex h-3 rounded-full bg-carbon-elevated overflow-hidden"
            >
              {levelData.map((level) => (
                <div
                  key={level.value}
                  className={`${level.bar} transition-all duration-300 motion-reduce:transition-none`}
                  style={{
                    width: `${level.percentage}%`,
                  }}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">

              {levelData.map((level) => (
                <div key={level.value}>
                  <div className="flex items-center gap-2">

                    <span
                      aria-hidden="true"
                      className={`size-2.5 rounded-full ${level.bar}`}
                    />

                    <span className="text-sm text-foreground-muted">
                      {level.label}
                    </span>
                  </div>

                  <p className={`mt-2 text-xl font-semibold ${level.color}`}>
                    {level.percentage.toFixed(1)}%
                  </p>

                  <p className="text-xs text-foreground-muted mt-1">
                    {level.count}{' '}
                    {level.count === 1
                      ? 'skill'
                      : 'skills'}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Skill Collection */}

          <Card padding="lg">

            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-semibold">
                  Your Skills
                </h2>

                <p className="mt-1 text-sm text-foreground-muted">
                  Showing {filteredSkills.length} of{' '}
                  {totalSkills} skills
                </p>
              </div>

              <Badge variant="skill">
                {totalSkills} Total
              </Badge>
            </div>

            {/* Search and Filters */}

            <div className="flex flex-col sm:flex-row gap-3 mb-6">

              <Input
                icon={Search}
                placeholder="Search your skills..."
                aria-label="Search skills"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                containerClassName="flex-1 min-w-0"
              />

              <div className="sm:w-48 shrink-0">
                <select
                  aria-label="Filter by proficiency"
                  value={levelFilter}
                  onChange={(e) =>
                    setLevelFilter(e.target.value)
                  }
                  className={selectClassName}
                >
                  <option value="ALL">
                    All Levels
                  </option>

                  {levels.map((level) => (
                    <option
                      key={level.value}
                      value={level.value}
                    >
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              {(searchTerm || levelFilter !== 'ALL') && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>

            {/* Skill Cards */}

            {filteredSkills.length === 0 ? (
              <EmptyState
                icon={
                  totalSkills === 0
                    ? Layers
                    : Search
                }
                variant="skill"
                title={
                  totalSkills === 0
                    ? 'No skills added yet'
                    : 'No matching skills'
                }
                description={
                  totalSkills === 0
                    ? 'Add your first technical skill to build your skill profile.'
                    : 'Try a different search or clear your filters.'
                }
                actionLabel={
                  totalSkills === 0
                    ? 'Add Skill'
                    : 'Clear filters'
                }
                onAction={
                  totalSkills === 0
                    ? openAddModal
                    : clearFilters
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">

                {filteredSkills.map((skill) => (
                  <Card
                    key={skill.id}
                    variant="elevated"
                    padding="md"
                    hover
                  >
                    <div className="flex items-center justify-between gap-2">

                      <div className="size-11 rounded-xl bg-skill-soft text-skill flex items-center justify-center shrink-0">
                        <Code2
                          size={22}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex items-center gap-1">

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            openEditModal(skill)
                          }
                          aria-label={`Edit ${skill.skill_name}`}
                          title="Edit proficiency"
                          className="p-2 rounded-control text-foreground-muted hover:bg-skill-soft hover:text-skill disabled:opacity-50"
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
                            openDeleteModal(skill)
                          }
                          aria-label={`Delete ${skill.skill_name}`}
                          title="Delete skill"
                          className="p-2 rounded-control text-foreground-muted hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                        >
                          <Trash2
                            size={17}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-4 text-base font-semibold capitalize break-words">
                      {skill.skill_name}
                    </h3>

                    <div className="mt-3">
                      <Badge
                        proficiency={skill.proficiency}
                        dot
                      />
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Add / Edit Skill Modal */}

      <Modal
        open={formOpen}
        onClose={closeFormModal}
        title={
          editingId !== null
            ? 'Edit Skill'
            : 'Add New Skill'
        }
        description={
          editingId !== null
            ? 'Update your current proficiency level.'
            : 'Add a technical skill to your profile.'
        }
        size="md"
        closeOnBackdrop={!saving}
        closeOnEscape={!saving}
        showCloseButton={!saving}
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <Input
            label="Skill name"
            icon={Code2}
            placeholder="e.g. Python, React, Docker"
            value={skillName}
            onChange={(e) =>
              setSkillName(e.target.value)
            }
            maxLength={100}
            disabled={saving || editingId !== null}
            required
          />

          <fieldset>
            <legend className="mb-3 text-sm font-medium">
              Proficiency level
            </legend>

            <div className="space-y-3">

              {levels.map((level) => {
                const Icon = level.icon

                return (
                  <label
                    key={level.value}
                    className={`flex items-center gap-3 p-4 rounded-control border cursor-pointer transition-colors ${
                      proficiency === level.value
                        ? 'border-brand bg-brand-soft'
                        : 'border-carbon-border bg-carbon-elevated hover:border-foreground-subtle'
                    }`}
                  >
                    <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${level.background} ${level.color}`}>
                      <Icon
                        size={20}
                        aria-hidden="true"
                      />
                    </div>

                    <span className="flex-1 text-sm font-medium">
                      {level.label}
                    </span>

                    <input
                      type="radio"
                      name="proficiency"
                      value={level.value}
                      checked={
                        proficiency === level.value
                      }
                      onChange={(e) =>
                        setProficiency(e.target.value)
                      }
                      disabled={saving}
                      className="size-4 accent-brand"
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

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
                ? 'Update Skill'
                : 'Add Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        title="Delete Skill"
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
              Delete Skill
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
            Are you sure you want to remove{' '}
            <strong className="text-foreground">
              {deleteTarget?.skill_name}
            </strong>
            {' '}from your skill profile?
            This action cannot be undone.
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

export default Skills