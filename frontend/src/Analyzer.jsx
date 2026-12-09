
import { useState } from 'react'
import api from './api/axios'
import AnalyzerResult from './AnalyzerResult'
import AnalysisHistory from './AnalysisHistory'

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
        job_description: jobDescription.trim()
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
          data?.detail || 'Please check your job description.'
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
  setAnalysis(item)
}

function handleDeleteAnalysis(id) {
  setAnalysis((previous) =>
    previous?.id === id ? null : previous
  )
}


  return (
    <div className="space-y-6">

      <header>
        <h2 className="text-3xl font-bold text-slate-800">
          AI Skill Gap Analyzer
        </h2>

        <p className="text-slate-500 mt-2">
          Compare your skills with job requirements and
          discover personalized learning recommendations.
        </p>
      </header>

      <section className="bg-white rounded-xl shadow-sm p-4 md:p-6">

        <h3 className="text-xl font-semibold text-slate-800">
          New Analysis
        </h3>

        <p className="text-sm text-slate-500 mt-2 mb-6">
          Enter a job description to identify your skill gaps.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label
              htmlFor="jobTitle"
              className="block font-medium text-slate-700 mb-2"
            >
              Job Title
            </label>

            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Backend Developer"
              maxLength={150}
              required
              disabled={loading}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="jobDescription"
              className="block font-medium text-slate-700 mb-2"
            >
              Job Description
            </label>

            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here..."
              rows={10}
              maxLength={15000}
              required
              disabled={loading}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <p className="text-xs text-slate-500 text-right mt-1">
              {jobDescription.length} / 15000 characters
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? 'Analyzing your skills...'
              : 'Analyze Skill Gap'}
          </button>

        </form>

      </section>

      {analysis && (
  <AnalyzerResult analysis={analysis} />
)}

<AnalysisHistory
        onSelect={handleSelectAnalysis}
        onDelete={handleDeleteAnalysis}
        refreshKey={refreshKey}
      />


    </div>
  )
}

export default Analyzer
