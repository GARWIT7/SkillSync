
import { useRef, useState } from 'react'
import {
  UploadCloud,
  FileText,
  Sparkles,
  ShieldCheck,
  X,
  LoaderCircle,
} from 'lucide-react'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function ResumeUpload({ onUpload, loading, error }) {

  const [file, setFile] = useState(null)
  const [consent, setConsent] = useState(false)
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)

  const fileInputRef = useRef(null)

  function handleFile(selectedFile) {

    if (loading || !selectedFile) return

    setFileError('')
    setFile(null)
    setConsent(false)

    const extension = selectedFile.name
      .split('.')
      .pop()
      .toLowerCase()

   if (
  !selectedFile.name.includes('.') ||
  !['pdf', 'docx'].includes(extension)
) {
      setFileError('Only PDF and DOCX files are supported.')
      return
    }

    if (selectedFile.size === 0) {
      setFileError('The selected file is empty.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError('Resume file size must not exceed 5 MB.')
      return
    }

    setFile(selectedFile)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)

    if (loading) return

    if (e.dataTransfer.files.length !== 1) {
      setFileError('Please upload one resume at a time.')
      return
    }

    handleFile(e.dataTransfer.files[0])
  }

  function removeFile() {
    setFile(null)
    setConsent(false)
    setFileError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (loading || !file || !consent) return

    onUpload(file, consent)
  }

  return (
    <section className="bg-carbon-card border border-carbon-border rounded-panel  p-4 md:p-6">

      <h3 className="text-xl font-bold text-resume">
        Upload your resume
      </h3>

      <p className="text-sm text-foreground-muted mt-2 mb-6">
        Extract your profile information and technical
        skills using AI.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          disabled={loading}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files[0])
            e.target.value = ''
          }}
        />

        {!file ? (

          <div
            onDragOver={(e) => {
              e.preventDefault()
              if (!loading) setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-panel p-8 text-center transition-colors ${
              dragging
                ? 'border-resume bg-resume-soft'
                : 'border-carbon-border bg-carbon-elevated'
            }`}
          >

            <div className="w-16 h-16 mx-auto rounded-full bg-resume-soft flex items-center justify-center mb-4">
              <UploadCloud
                size={30}
                className="text-resume"
              />
            </div>

            <h4 className="font-semibold text-resume">
              Drag and drop your resume here
            </h4>

            <p className="text-sm text-foreground-muted mt-2">
              or browse files from your device
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 bg-resume hover:bg-resume/85 text-carbon px-5 py-2.5 rounded-panel font-medium transition disabled:opacity-50"
            >
              Choose File
            </button>

            <p className="text-xs text-foreground-muted mt-4">
              PDF or DOCX Â· Maximum 5 MB
            </p>

          </div>

        ) : (

          <div className="flex items-center gap-4 border border-carbon-border bg-carbon-elevated rounded-panel p-4">

            <div className="bg-resume-soft rounded-panel p-3 shrink-0">
              <FileText
                size={26}
                className="text-resume"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="font-semibold text-resume truncate">
                {file.name}
              </p>

              <p className="text-sm text-foreground-muted mt-1">
                {(file.size / 1024).toFixed(1)} KB
              </p>

            </div>

            <button
              type="button"
              onClick={removeFile}
              disabled={loading}
              aria-label="Remove selected resume"
              className="p-2 rounded-control text-foreground-muted hover:bg-danger-soft hover:text-danger disabled:opacity-50"
            >
              <X size={20} />
            </button>

          </div>

        )}

        <label className="flex items-start gap-3 border border-carbon-border rounded-panel p-4">

          <input
            type="checkbox"
            checked={consent}
            disabled={loading || !file}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 w-4 h-4 accent-resume shrink-0"
          />

          <span className="text-sm text-foreground-muted">
            I consent to sending extracted resume text
            to Google Gemini AI for processing.
            This text may contain personal information.
            I have removed unnecessary sensitive details.
          </span>

        </label>

        {(fileError || error) && (
          <div
            role="alert"
            className="bg-danger-soft border border-danger/20 text-danger rounded-panel p-4 text-sm"
          >
            {fileError || error}
          </div>
        )}

        <button
          type="submit"
          disabled={!file || !consent || loading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-resume hover:bg-resume/85 text-carbon font-semibold px-6 py-3 rounded-panel transition disabled:opacity-50"
        >

          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Extracting resume information...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Extract Resume Information
            </>
          )}

        </button>

        <div className="flex items-start gap-2 text-sm text-foreground-muted">

          <ShieldCheck
            size={20}
            className="text-resume shrink-0"
          />

          <p>
            Your profile and skills will not be updated
            until you review and confirm the import.
          </p>

        </div>

      </form>

    </section>
  )
}

export default ResumeUpload
