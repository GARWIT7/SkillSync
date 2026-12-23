import { useState, useEffect } from 'react'

import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  Layers,
  Trophy,
  Target,
  ArrowUpRight,
  CircleAlert,
  Plus,
} from 'lucide-react'

import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const statusConfig = [
  {
    status: 'APPLIED',
    label: 'Applied',
    color: '#7B9FC4',
  },
  {
    status: 'INTERVIEW',
    label: 'Interview',
    color: '#FACC15',
  },
  {
    status: 'SELECTED',
    label: 'Selected',
    color: '#34D399',
  },
  {
    status: 'REJECTED',
    label: 'Rejected',
    color: '#FB7185',
  },
]

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}) {
  return (
    <Card padding="lg" hover>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-foreground-muted">
          {label}
        </p>

        <div
          className={`
            flex items-center justify-center
            size-11 rounded-xl shrink-0
            ${color}
          `}
        >
          <Icon size={22} aria-hidden="true" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </Card>
  )
}

export default function Dashboard({
  applications = [],
  interviews = [],
  skills = [],
  loading = false,
  error = '',
  onNavigate,
}) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const totalApplications = applications.length

  const selectedCount = applications.filter(
    (app) => app.status === 'SELECTED'
  ).length

  const successRate = totalApplications
    ? (selectedCount / totalApplications) * 100
    : 0

  const statusData = statusConfig.map((item) => ({
    ...item,
    count: applications.filter(
      (app) => app.status === item.status
    ).length,
  }))

  let currentAngle = 0

  const chartSegments = statusData
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = currentAngle

      currentAngle +=
        (item.count / totalApplications) * 360

      return `${item.color} ${start}deg ${currentAngle}deg`
    })

  if (currentAngle < 360) {
    chartSegments.push(
      `#303030 ${currentAngle}deg 360deg`
    )
  }

  const chartBackground = totalApplications
    ? `conic-gradient(${chartSegments.join(', ')})`
    : '#303030'

  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    )
    .slice(0, 5)

  const upcomingInterviews = interviews
    .filter(
      (item) =>
        new Date(item.interview_date).getTime() >= now
    )
    .sort(
      (a, b) =>
        new Date(a.interview_date) -
        new Date(b.interview_date)
    )
    .slice(0, 5)

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="Dashboard"
        description="Your career journey at a glance."
        icon={LayoutDashboard}
        actions={
          <Button
            onClick={() => onNavigate('Applications')}
          >
            <Plus size={18} />
            Applications
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner
          fullPage
          message="Loading dashboard..."
          description="Fetching your latest career activity."
        />
      ) : error ? (
        <Card padding="lg">
          <div
            role="alert"
            className="flex items-center gap-3 text-danger"
          >
            <CircleAlert
              size={22}
              className="shrink-0"
            />
            <p>{error}</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">

          {/* Statistics */}

          <section
            aria-label="Career statistics"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            <StatCard
              label="Total Applications"
              value={totalApplications}
              icon={BriefcaseBusiness}
              color="bg-application-soft text-application"
            />

            <StatCard
              label="Interviews"
              value={interviews.length}
              icon={CalendarDays}
              color="bg-interview-soft text-interview"
            />

            <StatCard
              label="Total Skills"
              value={skills.length}
              icon={Layers}
              color="bg-skill-soft text-skill"
            />

            <StatCard
              label="Selected"
              value={selectedCount}
              icon={Trophy}
              color="bg-success-soft text-success"
            />
          </section>

          {/* Analytics */}

          <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <Card
              padding="lg"
              className="xl:col-span-2"
            >
              <h2 className="text-lg font-semibold">
                Application Overview
              </h2>

              <p className="mt-1 text-sm text-foreground-muted">
                Distribution of your application statuses.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-8 mt-8">

                <div
                  aria-hidden="true"
                  className="size-44 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    background: chartBackground,
                  }}
                >
                  <div className="size-36 rounded-full bg-carbon-card flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold">
                      {totalApplications}
                    </span>

                    <span className="text-xs text-foreground-muted">
                      Applications
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-4">
                  {statusData.map((item) => (
                    <div key={item.status}>
                      <div className="flex items-center justify-between gap-3 mb-2">

                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="size-2.5 rounded-full"
                            style={{
                              backgroundColor: item.color,
                            }}
                          />

                          <span className="text-sm text-foreground-muted">
                            {item.label}
                          </span>
                        </div>

                        <span className="text-sm font-semibold">
                          {item.count}
                        </span>
                      </div>

                      <div
                        aria-hidden="true"
                        className="h-1.5 bg-carbon-elevated rounded-full overflow-hidden"
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            backgroundColor: item.color,
                            width: `${
                              totalApplications
                                ? (item.count /
                                    totalApplications) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Success Rate */}

            <Card padding="lg">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  Success Rate
                </h2>

                <div className="size-11 rounded-xl bg-success-soft text-success flex items-center justify-center shrink-0">
                  <Target size={22} />
                </div>
              </div>

              <p className="mt-8 text-4xl font-bold text-success">
                {successRate.toFixed(1)}%
              </p>

              <div
                aria-hidden="true"
                className="mt-5 h-2 rounded-full bg-carbon-elevated overflow-hidden"
              >
                <div
                  className="h-full bg-success rounded-full"
                  style={{
                    width: `${successRate}%`,
                  }}
                />
              </div>

              <p className="mt-4 text-sm text-foreground-muted">
                {selectedCount} selected out of{' '}
                {totalApplications} applications
              </p>
            </Card>
          </section>

          {/* Recent Applications */}

          <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <Card
              padding="lg"
              className="xl:col-span-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-lg font-semibold">
                    Recent Applications
                  </h2>

                  <p className="text-sm text-foreground-muted mt-1">
                    Your latest application activity.
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onNavigate('Applications')
                  }
                >
                  View all
                  <ArrowUpRight size={16} />
                </Button>
              </div>

              {recentApplications.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-carbon-border text-foreground-muted">
                        <th className="pb-3 pr-4 font-medium">
                          Company
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          Position
                        </th>
                        <th className="pb-3 pr-4 font-medium">
                          Status
                        </th>
                        <th className="pb-3 font-medium whitespace-nowrap">
                          Applied Date
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentApplications.map((app) => (
                        <tr
                          key={app.id}
                          className="border-b border-carbon-border last:border-0"
                        >
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="size-9 rounded-lg bg-carbon-elevated text-foreground flex items-center justify-center font-semibold shrink-0">
                                {app.company_name
                                  ?.charAt(0)
                                  .toUpperCase() || '?'}
                              </div>

                              <span className="font-medium">
                                {app.company_name}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 pr-4 text-foreground-muted">
                            {app.job_title}
                          </td>

                          <td className="py-4 pr-4">
                            <Badge
                              status={app.status}
                              dot
                            />
                          </td>

                          <td className="py-4 text-foreground-muted whitespace-nowrap">
                            {app.applied_date ||
                              'Not specified'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  icon={BriefcaseBusiness}
                  variant="application"
                  title="No applications yet"
                  description="Start tracking your career journey."
                  actionLabel="View Applications"
                  onAction={() =>
                    onNavigate('Applications')
                  }
                  compact
                />
              )}
            </Card>

            {/* Upcoming Interviews */}

            <Card padding="lg">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <h2 className="text-lg font-semibold">
                  Upcoming Interviews
                </h2>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onNavigate('Interviews')
                  }
                >
                  View all
                  <ArrowUpRight size={16} />
                </Button>
              </div>

              {upcomingInterviews.length ? (
                <div className="space-y-3">
                  {upcomingInterviews.map((interview) => {
                    const app = applications.find(
                      (item) =>
                        item.id === interview.application
                    )

                    return (
                      <div
                        key={interview.id}
                        className="rounded-xl bg-carbon-elevated border border-carbon-border p-4"
                      >
                        <div className="flex items-start gap-3">

                          <div className="size-10 rounded-lg bg-interview-soft text-interview flex items-center justify-center shrink-0">
                            <CalendarDays size={20} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm">
                              {app?.company_name ||
                                'Company not found'}
                            </h3>

                            <p className="mt-1 text-xs text-foreground-muted">
                              {app?.job_title ||
                                'Position not found'}
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 text-sm text-interview">
                          {new Date(
                            interview.interview_date
                          ).toLocaleString()}
                        </p>

                        <Badge
                          variant="neutral"
                          className="mt-3"
                        >
                          {interview.interview_type}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  variant="interview"
                  title="No upcoming interviews"
                  description="Your scheduled interviews will appear here."
                  compact
                />
              )}
            </Card>
          </section>
        </div>
      )}
    </div>
  )
}
