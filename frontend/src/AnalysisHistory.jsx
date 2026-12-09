
import { useEffect, useState } from 'react'
import api from './api/axios'

function AnalysisHistory({
  onSelect,
  onDelete,
  refreshKey
}) {

  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {

    let active = true

    async function fetchHistory() {

      setLoading(true)
      setError('')

      try {

        const response = await api.get('analyzer/')

        if (active) {
          setHistory(
            response.data.results || response.data
          )
        }

      } catch {

        if (active) {
          setError('Unable to load analysis history.')
        }

      } finally {

        if (active) {
          setLoading(false)
        }

      }
    }

    fetchHistory()

    return () => {
      active = false
    }

  }, [refreshKey])

  async function handleDelete(id) {

    if (deletingId !== null) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this analysis?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')

    try {

      await api.delete(`analyzer/${id}/`)

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      onDelete(id)

    } catch {

      setError('Unable to delete this analysis.')

    } finally {

      setDeletingId(null)

    }
  }

  return (
    <section className="bg-white rounded-xl shadow-sm p-5">

      <h3 className="text-xl font-semibold text-slate-800">
        Analysis History
      </h3>

      <p className="text-sm text-slate-500 mt-2 mb-5">
        View and manage your previous skill gap analyses.
      </p>

      {loading && (
        <p className="text-sm text-slate-500">
          Loading analysis history...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="bg-red-50 text-red-600 rounded-lg p-3 mb-4"
        >
          {error}
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <p className="text-sm text-slate-500">
          No analyses yet. Generate your first analysis
          to get started.
        </p>
      )}

      {!loading && (
        <div className="space-y-4">

          {history.map((item) => (

            <div
              key={item.id}
              className="border border-slate-200 rounded-lg p-4"
            >

              <div className="flex justify-between items-start gap-3">

                <div>
                  <h4 className="font-semibold text-slate-800">
                    {item.job_title}
                  </h4>

                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>

                <span className="text-2xl font-bold text-blue-600">
                  {item.match_score}%
                </span>

              </div>

              <div className="w-full h-2 bg-slate-200 rounded-full mt-4">

                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${item.match_score}%` }}
                />

              </div>

              <div className="flex flex-wrap justify-between gap-3 mt-4">

                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  disabled={deletingId === item.id}
                  className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg disabled:opacity-50"
                >
                  View Analysis
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId !== null}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                >
                  {deletingId === item.id
                    ? 'Deleting...'
                    : 'Delete'}
                </button>

              </div>

            </div>

          ))}

        </div>
      )}

    </section>
  )
}

export default AnalysisHistory
