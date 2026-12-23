
import { useState, useEffect } from 'react'

import api from './api/axios'

import Applications from './Applications'
import Login from './Login'
import Skills from './Skills'
import Interviews from './Interviews'
import Profile from './Profile'
import Register from './Register'
import Analyzer from './Analyzer'
import ResumeImport from './ResumeImport'

import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('accessToken'))
  )

  const [showRegister, setShowRegister] = useState(false)
  const [activePage, setActivePage] = useState('Dashboard')

  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [skills, setSkills] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoggedIn || activePage !== 'Dashboard') return

    let cancelled = false

    async function fetchDashboardData() {
      setLoading(true)
      setError('')

      try {
        const [
          applicationsResponse,
          interviewsResponse,
          skillsResponse,
        ] = await Promise.all([
          api.get('applications/'),
          api.get('interviews/'),
          api.get('skills/'),
        ])

        if (!cancelled) {
          setApplications(applicationsResponse.data)
          setInterviews(interviewsResponse.data)
          setSkills(skillsResponse.data)
        }
      } catch {
        if (!cancelled) {
          setError(
            'Failed to load dashboard data. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchDashboardData()

    return () => {
      cancelled = true
    }
  }, [isLoggedIn, activePage])

  function handleLogout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')

    setApplications([])
    setInterviews([])
    setSkills([])
    setError('')
    setLoading(true)
    setActivePage('Dashboard')
    setShowRegister(false)
    setIsLoggedIn(false)
  }

  if (!isLoggedIn) {
    return showRegister ? (
      <Register
        onRegister={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={() => setIsLoggedIn(true)}
        onShowRegister={() => setShowRegister(true)}
      />
    )
  }

  return (
    <AppLayout
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    >
      {activePage === 'Dashboard' && (
        <Dashboard
          applications={applications}
          interviews={interviews}
          skills={skills}
          loading={loading}
          error={error}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'Applications' && <Applications />}

      {activePage === 'My Skills' && <Skills />}

      {activePage === 'Interviews' && <Interviews />}

      {activePage === 'AI Analyzer' && <Analyzer />}

      {activePage === 'Resume Import' && <ResumeImport />}

      {activePage === 'Profile' && <Profile />}
    </AppLayout>
  )
}

export default App
