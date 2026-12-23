import { useState } from 'react'

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  CircleAlert,
} from 'lucide-react'

import api from './api/axios'
import AuthLayout from './components/layout/AuthLayout'
import Input from './components/ui/Input'
import Button from './components/ui/Button'

function Login({ onLogin, onShowRegister }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()

    if (loading) return

    setError('')
    setLoading(true)

    try {
      const response = await api.post('users/login/', {
        username,
        password,
      })

      localStorage.setItem(
        'accessToken',
        response.data.access
      )

      localStorage.setItem(
        'refreshToken',
        response.data.refresh
      )

      onLogin()
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Invalid username or password.')
      } else if (err.response?.status === 429) {
        setError('Too many attempts. Please try again later.')
      } else if (!err.response) {
        setError('Unable to connect. Check your internet connection and try again.')
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue your career journey."
      footer={
        <>
          New to SkillSync?{' '}
          <button
            type="button"
            onClick={onShowRegister}
            disabled={loading}
            className="font-semibold text-brand hover:text-brand-hover transition-colors disabled:opacity-50"
          >
            Create an account
          </button>
        </>
      }
    >
      <form
        onSubmit={handleLogin}
        className="space-y-5"
      >
        <Input
          label="Username"
          icon={UserRound}
          name="username"
          placeholder="Enter your username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={loading}
          required
        />

        <div className="relative">
          <Input
            label="Password"
            icon={LockKeyhole}
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="pr-12"
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 bottom-2.5 p-1 rounded-md text-foreground-muted hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        </div>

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
          loadingText="Signing in..."
          className="w-full mt-2"
        >
          Sign in
          <ArrowRight size={19} />
        </Button>
      </form>
    </AuthLayout>
  )
}

export default Login