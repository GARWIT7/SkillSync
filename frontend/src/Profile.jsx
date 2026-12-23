import { useState, useEffect } from 'react'

import {
  UserRound,
  Mail,
  GraduationCap,
  BriefcaseBusiness,
  CalendarDays,
  Lock,
  Save,
  RotateCcw,
  CircleAlert,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'

import api from './api/axios'

import Card from './components/ui/Card'
import Button from './components/ui/Button'
import Input from './components/ui/Input'
import Badge from './components/ui/Badge'
import PageHeader from './components/ui/PageHeader'
import EmptyState from './components/ui/EmptyState'
import LoadingSpinner from './components/ui/LoadingSpinner'

const initialProfile = {
  username: '',
  email: '',
  full_name: '',
  college: '',
  graduation_year: '',
  target_role: '',
}

const editableFields = [
  'full_name',
  'email',
  'college',
  'graduation_year',
  'target_role',
]

function normalizeProfile(data) {
  return Object.fromEntries(
    Object.keys(initialProfile).map((field) => [
      field,
      String(data[field] ?? ''),
    ])
  )
}

function Profile() {
  const [profile, setProfile] = useState(initialProfile)
  const [savedProfile, setSavedProfile] = useState(initialProfile)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [success, setSuccess] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    let cancelled = false

    async function fetchProfile() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('users/profile/')

        if (!cancelled) {
          const data = normalizeProfile(response.data)

          setProfile(data)
          setSavedProfile(data)
        }
      } catch {
        if (!cancelled) {
          setError(
            'Failed to load profile. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProfile()

    return () => {
      cancelled = true
    }
  }, [retry])

  function handleChange(e) {
    const { name, value } = e.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFieldErrors((previous) => ({
      ...previous,
      [name]: '',
    }))

    setSuccess('')
    setSaveError('')
  }

  function handleReset() {
    setProfile({ ...savedProfile })
    setFieldErrors({})
    setSaveError('')
    setSuccess('')
  }

  const hasChanges = editableFields.some(
    (field) =>
      profile[field] !== savedProfile[field]
  )

  async function handleSave(e) {
    e.preventDefault()

    if (saving || !hasChanges) return

    setSaving(true)
    setSaveError('')
    setSuccess('')
    setFieldErrors({})

    try {
      const response = await api.patch(
        'users/profile/',
        {
          full_name: profile.full_name.trim(),
          email: profile.email.trim(),
          college: profile.college.trim(),
          graduation_year:
            profile.graduation_year === ''
              ? null
              : Number(profile.graduation_year),
          target_role: profile.target_role.trim(),
        }
      )

      const data = normalizeProfile(response.data)

      setProfile(data)
      setSavedProfile(data)
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      const status = err.response?.status
      const data = err.response?.data

      if (status === 400 && data) {
        const errors = {}

        editableFields.forEach((field) => {
          if (Array.isArray(data[field])) {
            errors[field] = data[field].join(' ')
          } else if (typeof data[field] === 'string') {
            errors[field] = data[field]
          }
        })

        setFieldErrors(errors)

        setSaveError(
          typeof data.detail === 'string'
            ? data.detail
            : 'Please review your profile information.'
        )
      } else if (status === 401) {
        setSaveError(
          'Your session has expired. Please log in again.'
        )
      } else {
        setSaveError(
          'Could not update your profile. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const completedFields = editableFields.filter(
    (field) => savedProfile[field].trim() !== ''
  ).length

  const completion = Math.round(
    (completedFields / editableFields.length) * 100
  )

  const displayName =
    savedProfile.full_name.trim() ||
    savedProfile.username ||
    'Your Profile'

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="My Profile"
        description="Manage your personal and career information."
        icon={UserRound}
        variant="primary"
      />

      {loading ? (
        <LoadingSpinner
          fullPage
          message="Loading your profile..."
        />
      ) : error ? (
        <Card padding="lg">
          <EmptyState
            icon={CircleAlert}
            title="Unable to load profile"
            description={error}
            actionLabel="Try again"
            actionIcon={RefreshCw}
            onAction={() =>
              setRetry((previous) => previous + 1)
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">

          {/* Profile Overview */}

          <Card
            padding="lg"
            className="relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute -top-20 -right-20 size-64 rounded-full bg-brand/5 blur-3xl pointer-events-none"
            />

            <div className="relative">

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">

                <div className="size-24 rounded-full bg-brand-soft text-brand flex items-center justify-center text-3xl font-bold border border-brand/20 shrink-0">
                  {initials}
                </div>

                <div className="flex-1 min-w-0">

                  <h2 className="text-2xl font-bold break-words">
                    {displayName}
                  </h2>

                  <p className="mt-1 text-sm text-foreground-muted break-words">
                    @{savedProfile.username}
                  </p>

                  <div className="mt-3">
                    <Badge variant="info">
                      <BriefcaseBusiness
                        size={14}
                        aria-hidden="true"
                      />

                      {savedProfile.target_role ||
                        'Target role not specified'}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Profile Completeness */}

              <div className="mt-6 pt-6 border-t border-carbon-border">

                <div className="flex items-center justify-between gap-3 mb-3">

                  <span className="text-sm font-medium">
                    Profile completeness
                  </span>

                  <span className="text-sm font-semibold text-success">
                    {completion}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Profile completeness"
                  aria-valuenow={completion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2.5 rounded-full bg-carbon-elevated overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-success transition-all duration-500 motion-reduce:transition-none"
                    style={{ width: `${completion}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-foreground-muted">
                  {completedFields} of {editableFields.length}
                  {' '}profile fields completed.
                </p>
              </div>
            </div>
          </Card>

          <form
            onSubmit={handleSave}
            className="space-y-6"
          >

            {/* Personal Information */}

            <Card padding="lg">

              <div className="flex items-center gap-3 mb-6">

                <div className="size-11 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
                  <UserRound size={22} aria-hidden="true" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Personal Information
                  </h3>

                  <p className="text-sm text-foreground-muted mt-1">
                    Manage your account details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <Input
                  label="Full Name"
                  name="full_name"
                  icon={UserRound}
                  value={profile.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  maxLength={150}
                  error={fieldErrors.full_name}
                  disabled={saving}
                />

                <Input
                  label="Username"
                  icon={Lock}
                  value={profile.username}
                  helperText="Your username cannot be changed."
                  disabled
                />

                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  icon={Mail}
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  error={fieldErrors.email}
                  disabled={saving}
                  containerClassName="md:col-span-2"
                />
              </div>
            </Card>

            {/* Career Information */}

            <Card padding="lg">

              <div className="flex items-center gap-3 mb-6">

                <div className="size-11 rounded-xl bg-skill-soft text-skill flex items-center justify-center shrink-0">
                  <GraduationCap
                    size={23}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold">
                    Career Information
                  </h3>

                  <p className="text-sm text-foreground-muted mt-1">
                    Keep your education and career goals updated.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <Input
                  label="College"
                  name="college"
                  icon={GraduationCap}
                  value={profile.college}
                  onChange={handleChange}
                  placeholder="Enter your college"
                  maxLength={150}
                  error={fieldErrors.college}
                  disabled={saving}
                />

                <Input
                  label="Graduation Year"
                  name="graduation_year"
                  type="number"
                  icon={CalendarDays}
                  value={profile.graduation_year}
                  onChange={handleChange}
                  placeholder="e.g. 2028"
                  min={1900}
                  max={2100}
                  step={1}
                  error={fieldErrors.graduation_year}
                  disabled={saving}
                />

                <Input
                  label="Target Role"
                  name="target_role"
                  icon={BriefcaseBusiness}
                  value={profile.target_role}
                  onChange={handleChange}
                  placeholder="e.g. Backend Developer"
                  maxLength={100}
                  error={fieldErrors.target_role}
                  disabled={saving}
                  containerClassName="md:col-span-2"
                />
              </div>
            </Card>

            {/* Save Feedback */}

            {success && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-control bg-success-soft text-success p-4 text-sm"
              >
                <CheckCircle2
                  size={20}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {success}
              </div>
            )}

            {saveError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-control bg-danger-soft text-danger p-4 text-sm"
              >
                <CircleAlert
                  size={20}
                  className="shrink-0"
                  aria-hidden="true"
                />
                {saveError}
              </div>
            )}

            {/* Save Actions */}

            <Card padding="md">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                <p className="text-sm text-foreground-muted">
                  {hasChanges
                    ? 'You have unsaved changes.'
                    : 'All changes are saved.'}
                </p>

                <div className="flex flex-wrap gap-3">

                  <Button
                    variant="secondary"
                    onClick={handleReset}
                    disabled={saving || !hasChanges}
                  >
                    <RotateCcw
                      size={16}
                      aria-hidden="true"
                    />
                    Reset Changes
                  </Button>

                  <Button
                    type="submit"
                    loading={saving}
                    loadingText="Saving..."
                    disabled={!hasChanges}
                  >
                    <Save size={17} aria-hidden="true" />
                    Save Changes
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        </div>
      )}
    </div>
  )
}

export default Profile