import { useState } from 'react'

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  GraduationCap,
  CalendarDays,
  BriefcaseBusiness,
  ArrowRight,
  CircleAlert,
} from 'lucide-react'

import api from './api/axios'
import AuthLayout from './components/layout/AuthLayout'
import Input from './components/ui/Input'
import Button from './components/ui/Button'

function Register({ onRegister }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    college: '',
    graduation_year: '',
    target_role: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    setFieldErrors((prev) => ({
      ...prev,
      [name]: '',
    }))
  }

  async function handleRegister(e) {
    e.preventDefault()

    if (loading) return

    setError('')
    setFieldErrors({})
    setLoading(true)

    try {
      await api.post('users/register/', {
        ...formData,
        graduation_year:
          formData.graduation_year || null,
      })

      alert('Registration successful! Please log in.')

      onRegister()
    } catch (err) {
      const responseData = err.response?.data

      if (
        err.response?.status === 400 &&
        responseData &&
        typeof responseData === 'object'
      ) {
        const errors = {}

        Object.keys(formData).forEach((field) => {
          const message = responseData[field]

          if (Array.isArray(message)) {
            errors[field] = message.join(' ')
          } else if (typeof message === 'string') {
            errors[field] = message
          }
        })

        setFieldErrors(errors)
        setError('Please check your details and try again.')
      } else if (err.response?.status === 429) {
        setError('Too many attempts. Please try again later.')
      } else if (!err.response) {
        setError('Unable to connect. Please try again.')
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Start building your career with SkillSync."
      wide
      footer={
        <>
          Already have an account?{' '}
          <button
            type="button"
            onClick={onRegister}
            disabled={loading}
            className="font-semibold text-brand hover:text-brand-hover disabled:opacity-50"
          >
            Sign in
          </button>
        </>
      }
    >
      <form
        onSubmit={handleRegister}
        className="space-y-6"
      >

        {/* Account Information */}

        <section className="space-y-4">
          <div className="border-b border-carbon-border pb-3">
            <h2 className="text-sm font-semibold text-foreground">
              Account information
            </h2>

            <p className="mt-1 text-xs text-foreground-muted">
              Set up your login credentials.
            </p>
          </div>

          <Input
            label="Username"
            icon={UserRound}
            name="username"
            placeholder="Choose a username"
            autoComplete="username"
            value={formData.username}
            onChange={handleChange}
            error={fieldErrors.username}
            disabled={loading}
            required
          />

          <Input
            label="Email address"
            icon={Mail}
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            disabled={loading}
            required
          />

          <div>
            <label
              htmlFor="register-password"
              className="block mb-2 text-sm font-medium text-foreground"
            >
              Password <span className="text-danger">*</span>
            </label>

            <div className="relative">
              <LockKeyhole
                size={19}
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
              />

              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                disabled={loading}
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby="password-description"
                className={`w-full min-h-11 rounded-control border bg-carbon-elevated text-foreground text-sm pl-10 pr-12 py-3 placeholder:text-foreground-subtle focus:border-brand disabled:opacity-50 ${
                  fieldErrors.password
                    ? 'border-danger'
                    : 'border-carbon-border'
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-foreground-muted hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <p
              id="password-description"
              className={`mt-2 text-xs ${
                fieldErrors.password
                  ? 'text-danger'
                  : 'text-foreground-muted'
              }`}
            >
              {fieldErrors.password ||
                'Use at least 8 characters.'}
            </p>
          </div>
        </section>

        {/* Career Information */}

        <section className="space-y-4">
          <div className="border-b border-carbon-border pb-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Career information
              </h2>

              <span className="text-xs text-foreground-muted">
                Optional
              </span>
            </div>

            <p className="mt-1 text-xs text-foreground-muted">
              Personalize your career workspace.
            </p>
          </div>

          <Input
            label="Full name"
            icon={UserRound}
            name="full_name"
            placeholder="Enter your full name"
            autoComplete="name"
            value={formData.full_name}
            onChange={handleChange}
            error={fieldErrors.full_name}
            disabled={loading}
          />

          <Input
            label="College / University"
            icon={GraduationCap}
            name="college"
            placeholder="Your institution"
            value={formData.college}
            onChange={handleChange}
            error={fieldErrors.college}
            disabled={loading}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Graduation year"
              icon={CalendarDays}
              name="graduation_year"
              type="number"
              placeholder="2028"
              value={formData.graduation_year}
              onChange={handleChange}
              error={fieldErrors.graduation_year}
              disabled={loading}
            />

            <Input
              label="Target role"
              icon={BriefcaseBusiness}
              name="target_role"
              placeholder="Backend Developer"
              value={formData.target_role}
              onChange={handleChange}
              error={fieldErrors.target_role}
              disabled={loading}
            />
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-control border border-danger/30 bg-danger-soft p-4 text-sm text-danger"
          >
            <CircleAlert
              size={19}
              className="shrink-0"
              aria-hidden="true"
            />

            <p>{error}</p>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          loading={loading}
          loadingText="Creating account..."
          className="w-full"
        >
          Create account
          <ArrowRight size={19} />
        </Button>
      </form>
    </AuthLayout>
  )
}

export default Register