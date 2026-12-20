
import { useState } from 'react'
import {
  FileText,
  CheckCircle2,
  ArrowLeft,
  UserRound,
  Layers,
  ShieldCheck,
} from 'lucide-react'

import api from './api/axios'
import ResumeUpload from './ResumeUpload'
import ResumePreview from './ResumePreview'


function ResumeImport() {

  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [parsedData, setParsedData] = useState(null)
  const [importResult, setImportResult] = useState(null)


  // Extract resume information

  async function handleUpload(file, consent) {

    if (loading || importing) return

    setError('')
    setParsedData(null)
    setImportResult(null)
    setLoading(true)

    const formData = new FormData()

    formData.append('resume', file)
    formData.append('consent', String(consent))

    try {

      const response = await api.post(
        'resume/parse/',
        formData
      )

      setParsedData(response.data)

    } catch (err) {

      const status = err.response?.status
      const data = err.response?.data

      if (status === 400) {

        setError(
          data?.resume?.[0] ||
          data?.consent?.[0] ||
          data?.detail ||
          'Please check your resume and try again.'
        )

      } else if (status === 401) {

        setError(
          'Your session has expired. Please log in again.'
        )

      } else if (status === 429) {

        setError(
          'Request limit reached. Please wait and try again.'
        )

      } else if (status === 413) {

        setError(
          'The uploaded resume is too large.'
        )

      } else if (status === 502 || status === 503) {

        setError(
          'AI processing is temporarily unavailable. Please try again later.'
        )

      } else {

        setError(
          'Unable to process your resume. Please try again.'
        )

      }

    } finally {

      setLoading(false)

    }
  }


  // Import reviewed profile and skills

  async function handleImport(payload) {

    if (importing || loading) return

    setError('')
    setImporting(true)

    try {

      const response = await api.post(
        'resume/import/',
        payload
      )

      setImportResult(response.data)
      setParsedData(null)

    } catch (err) {

      const status = err.response?.status
      const data = err.response?.data

      if (status === 400) {

        setError(
          data?.detail ||
          data?.confirmed?.[0] ||
          data?.non_field_errors?.[0] ||
          'Please check your profile information and selected skills.'
        )

      } else if (status === 401) {

        setError(
          'Your session has expired. Please log in again.'
        )

      } else if (status === 409) {

        setError(
          'A database conflict occurred. Please try again.'
        )

      } else if (status === 429) {

        setError(
          'Request limit reached. Please wait and try again.'
        )

      } else {

        setError(
          'Unable to import your resume. Please try again.'
        )

      }

    } finally {

      setImporting(false)

    }
  }


  // Reset the import workflow

  function handleReset() {

    if (loading || importing) return

    setParsedData(null)
    setImportResult(null)
    setError('')

  }


  const updatedFields =
    importResult?.profile?.updated_fields || []

  const skippedFields =
    importResult?.profile?.skipped_fields || []

  const addedSkills =
    importResult?.skills?.added_skills || []

  const skippedSkills =
    importResult?.skills?.skipped_skills || []

  const addedCount =
    importResult?.skills?.added_count || 0

  const skippedCount =
    importResult?.skills?.skipped_count || 0


  return (

    <div className="space-y-6">

      {/* Page Header */}

      <header className="flex items-start gap-4">

        <div className="bg-sage/50 rounded-xl p-3 shrink-0">

          <FileText
            size={28}
            className="text-primary"
          />

        </div>

        <div>

          <h2 className="text-3xl font-bold text-primary">
            Resume Import
          </h2>

          <p className="text-muted mt-2">
            Turn your resume into a personalized skill
            profile with AI-powered extraction.
          </p>

        </div>

      </header>


      {/* Step 1: Upload Resume */}

      {!parsedData && !importResult && (

        <ResumeUpload
          onUpload={handleUpload}
          loading={loading}
          error={error}
        />

      )}


      {/* Step 2: Review Resume Information */}

      {parsedData && !importResult && (

        <ResumePreview
          parsedData={parsedData}
          onImport={handleImport}
          onBack={handleReset}
          loading={importing}
          error={error}
        />

      )}


      {/* Step 3: Import Result */}

      {importResult && (

        <section className="bg-surface border border-border rounded-2xl shadow-sm p-4 md:p-6 space-y-6">

          {/* Success Header */}

          <div
            role="status"
            className="flex items-start gap-4"
          >

            <div className="bg-green-100 rounded-full p-3 shrink-0">

              <CheckCircle2
                size={30}
                className="text-green-600"
              />

            </div>

            <div>

              <h3 className="text-2xl font-bold text-primary">
                Resume Imported Successfully
              </h3>

              <p className="text-sm text-muted mt-2">
                Your import request has been completed.
                Review the changes below.
              </p>

            </div>

          </div>


          {/* Import Statistics */}

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

            <div className="bg-green-50 border border-green-100 rounded-xl p-4">

              <p className="text-sm text-green-700">
                Skills Added
              </p>

              <p className="text-3xl font-bold text-green-700 mt-2">
                {addedCount}
              </p>

            </div>

            <div className="bg-linen rounded-xl p-4">

              <p className="text-sm text-muted">
                Skills Skipped
              </p>

              <p className="text-3xl font-bold text-primary mt-2">
                {skippedCount}
              </p>

            </div>

            <div className="bg-sage/30 rounded-xl p-4">

              <p className="text-sm text-muted">
                Profile Fields Updated
              </p>

              <p className="text-3xl font-bold text-primary mt-2">
                {updatedFields.length}
              </p>

            </div>

            <div className="bg-linen rounded-xl p-4">

              <p className="text-sm text-muted">
                Profile Fields Preserved
              </p>

              <p className="text-3xl font-bold text-primary mt-2">
                {skippedFields.length}
              </p>

            </div>

          </div>


          {/* Profile Summary */}

          <div className="border border-border rounded-xl p-5">

            <div className="flex items-center gap-3 mb-4">

              <UserRound
                size={22}
                className="text-primary"
              />

              <h4 className="font-semibold text-primary">
                Profile Information
              </h4>

            </div>

            {updatedFields.length > 0 ? (

              <div className="flex flex-wrap gap-2">

                {updatedFields.map((field) => (

                  <span
                    key={field}
                    className="bg-green-100 text-green-700 rounded-lg px-3 py-2 text-sm capitalize"
                  >
                    {field.replaceAll('_', ' ')}
                  </span>

                ))}

              </div>

            ) : (

              <p className="text-sm text-muted">
                No profile fields needed updating.
              </p>

            )}

            {skippedFields.length > 0 && (

              <p className="text-sm text-muted mt-4">
                Existing values preserved: {' '}
                {skippedFields
                  .map((field) =>
                    field.replaceAll('_', ' ')
                  )
                  .join(', ')}
              </p>

            )}

          </div>


          {/* Added Skills */}

          <div className="border border-border rounded-xl p-5">

            <div className="flex items-center gap-3 mb-4">

              <Layers
                size={22}
                className="text-primary"
              />

              <h4 className="font-semibold text-primary">
                Newly Added Skills
              </h4>

            </div>

            {addedSkills.length > 0 ? (

              <div className="flex flex-wrap gap-2">

                {addedSkills.map((skill) => (

                  <span
                    key={skill}
                    className="bg-sage/40 text-primary rounded-lg px-3 py-2 text-sm font-medium"
                  >
                    {skill}
                  </span>

                ))}

              </div>

            ) : (

              <p className="text-sm text-muted">
                No new skills were added.
              </p>

            )}

            {skippedSkills.length > 0 && (

              <div className="mt-5">

                <p className="text-sm font-medium text-muted mb-3">
                  Existing skills skipped
                </p>

                <div className="flex flex-wrap gap-2">

                  {skippedSkills.map((skill) => (

                    <span
                      key={skill}
                      className="bg-linen text-muted rounded-lg px-3 py-2 text-sm"
                    >
                      {skill}
                    </span>

                  ))}

                </div>

              </div>

            )}

          </div>


          {/* Data Protection Notice */}

          <div className="bg-sage/20 rounded-xl p-4 flex items-start gap-3">

            <ShieldCheck
              size={22}
              className="text-primary shrink-0"
            />

            <p className="text-sm text-muted">
  Only empty profile fields and explicitly approved
  profile replacements were updated. Existing skill
  proficiency levels have been preserved.
  Visit My Skills or Profile to review your saved
  information.
</p>

          </div>


          {/* Reset Button */}

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-3 rounded-xl font-medium"
          >

            <ArrowLeft size={18} />

            Import Another Resume

          </button>

        </section>

      )}

    </div>

  )
}

export default ResumeImport
