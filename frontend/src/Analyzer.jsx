import { useState } from 'react'
import {
  Sparkles,
  BriefcaseBusiness,
  FileText,
  CircleAlert,
} from 'lucide-react'

import api from './api/axios'
import AnalyzerResult from './AnalyzerResult'
import AnalysisHistory from './AnalysisHistory'

import Card from './components/ui/Card'
import Button from './components/ui/Button'
import Input from './components/ui/Input'
import PageHeader from './components/ui/PageHeader'
import LoadingSpinner from './components/ui/LoadingSpinner'

function Analyzer() {
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  async function handleSubmit(e) {
    e.preventDefault()

    if (loading) return

    setError('')

    if (jobTitle.trim().length < 2) {
      setError('Please enter a valid job title.')
      return
    }

    if (jobDescription.trim().length < 20) {
      setError(
        'Job description must contain at least 20 characters.'
      )
      return
    }

    setLoading(true)
    setAnalysis(null)

    try {
      const response = await api.post('analyzer/', {
        job_title: jobTitle.trim(),
        job_description: jobDescription.trim(),
      })

      setAnalysis(response.data)
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      const status = err.response?.status
      const data = err.response?.data

      if (status === 429) {
        setError(
          'Request limit reached. Please wait and try again.'
        )
      } else if (status === 503) {
        setError(
          'AI service is temporarily unavailable. Please try again later.'
        )
      } else if (status === 401) {
        setError(
          'Your session has expired. Please log in again.'
        )
      } else if (status === 400) {
        setError(
          typeof data?.detail === 'string'
            ? data.detail
            : 'Please check your job description.'
        )
      } else {
        setError(
          'Unable to complete the analysis. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  function handleSelectAnalysis(item) {
    if (!loading) {
      setAnalysis(item)
    }
  }

  function handleDeleteAnalysis(id) {
    setAnalysis((previous) =>
      previous?.id === id ? null : previous
    )
  }

  return (
    <div className="carbon-theme carbon-fade-in">

      <PageHeader
        title="AI Skill Gap Analyzer"
        description="Compare your skills with job requirements and discover personalized learning opportunities."
        icon={Sparkles}
        variant="ai"
      />

      <div className="space-y-6">

        {/* Analysis Form */}

        <Card
          padding="lg"
          className="relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 size-64 rounded-full bg-ai/10 blur-3xl pointer-events-none"
          />

          <div className="relative">

            <div className="flex items-center gap-3 mb-6">

              <div className="size-12 rounded-xl bg-ai-soft text-ai flex items-center justify-center shrink-0">
                <Sparkles size={24} aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  New Analysis
                </h2>

                <p className="text-sm text-foreground-muted mt-1">
                  Discover your strengths and skill gaps.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <Input
                label="Job title"
                icon={BriefcaseBusiness}
                placeholder="e.g. Backend Developer"
                value={jobTitle}
                onChange={(e) =>
                  setJobTitle(e.target.value)
                }
                maxLength={150}
                required
                disabled={loading}
              />

              <div>
                <label
                  htmlFor="jobDescription"
                  className="flex items-center gap-2 text-sm font-medium mb-3"
                >
                  <FileText
                    size={16}
                    className="text-ai"
                    aria-hidden="true"
                  />
                  Job description
                </label>

                <textarea
                  id="jobDescription"
                  value={jobDescription}
                  onChange={(e) =>
                    setJobDescription(e.target.value)
                  }
                  placeholder="Paste the complete job description here..."
                  rows={8}
                  maxLength={15000}
                  required
                  disabled={loading}
                  className="w-full rounded-control border border-carbon-border bg-carbon-elevated text-foreground placeholder:text-foreground-subtle px-4 py-3 text-sm leading-relaxed resize-y focus:border-ai disabled:opacity-50"
                />

                <p className="mt-2 text-xs text-foreground-muted text-right">
                  {jobDescription.length} / 15000 characters
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-control bg-danger-soft text-danger p-4 text-sm"
                >
                  <CircleAlert
                    size={19}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                  {error}
                </div>
              )}

              <Button
                type="submit"
                loading={loading}
                loadingText="Analyzing your skills..."
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <Sparkles
                  size={18}
                  className="text-ai"
                  aria-hidden="true"
                />
                Analyze Skill Gap
              </Button>

              <p className="text-xs text-foreground-muted">
                AI-generated recommendations are guidance,
                not a guarantee of job eligibility.
              </p>
            </form>
          </div>
        </Card>

        {/* Loading State */}

        {loading && (
          <Card padding="lg">
            <LoadingSpinner
              size="lg"
              variant="ai"
              message="Analyzing your skill profile..."
              description="Comparing job requirements with your existing skills and generating learning recommendations."
            />
          </Card>
        )}

        {/* Analysis Results */}

        {!loading && analysis && (
          <AnalyzerResult analysis={analysis} />
        )}

        {/* Analysis History */}

        <AnalysisHistory
          onSelect={handleSelectAnalysis}
          onDelete={handleDeleteAnalysis}
          refreshKey={refreshKey}
        />
      </div>
    </div>
  )
}

export default Analyzer