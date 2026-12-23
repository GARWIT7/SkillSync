
import { useState } from 'react'
import {
  UserRound,
  Layers,
  Plus,
  X,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react'

const PROFICIENCY_LEVELS = [
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
]

const PROFILE_FIELDS = [
  {
    field: 'full_name',
    label: 'Full Name',
    maxLength: 150,
  },
  {
    field: 'college',
    label: 'College',
    maxLength: 150,
  },
  {
    field: 'graduation_year',
    label: 'Graduation Year',
    type: 'number',
    min: 1900,
    max: 2100,
  },
  {
    field: 'target_role',
    label: 'Target Role',
    maxLength: 100,
  },
]

function ResumePreview({
  parsedData,
  onImport,
  onBack,
  loading,
  error,
}) {
  const [profile, setProfile] = useState({
    full_name: parsedData.profile?.full_name || '',
    college: parsedData.profile?.college || '',
    graduation_year: parsedData.profile?.graduation_year ?? '',
    target_role: parsedData.profile?.target_role || '',
  })

  const currentProfile = parsedData.current_profile || {}

  const [overwriteFields, setOverwriteFields] = useState([])

  const [skills, setSkills] = useState(
    (parsedData.skills || []).map((skill) => ({
      ...skill,
      selected: !skill.already_exists && skill.selected,
    }))
  )

  const [newSkill, setNewSkill] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [localError, setLocalError] = useState('')

  const selectedCount = skills.filter(
    (skill) => skill.selected && !skill.already_exists
  ).length

  const existingCount = skills.filter(
    (skill) => skill.already_exists
  ).length

  // Update profile fields

  function handleProfileChange(field, value) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }))

    setOverwriteFields((previous) =>
      previous.filter((item) => item !== field)
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Normalize profile values for comparison

  function normalizeProfileValue(field, value) {
    if (value === null || value === undefined) {
      return ''
    }

    const normalized = String(value).trim()

    if (field === 'graduation_year' && normalized !== '') {
      const year = Number(normalized)

      if (Number.isInteger(year)) {
        return String(year)
      }
    }

    return normalized
  }

  // Determine whether a field can be replaced

  function canOverwriteField(field) {
    const currentValue = normalizeProfileValue(
      field,
      currentProfile[field]
    )

    const newValue = normalizeProfileValue(
      field,
      profile[field]
    )

    return (
      currentValue !== '' &&
      newValue !== '' &&
      currentValue !== newValue
    )
  }

  // Approve or reject profile replacement

  function handleOverwriteToggle(field) {
    if (!canOverwriteField(field)) {
      return
    }

    setOverwriteFields((previous) =>
      previous.includes(field)
        ? previous.filter((item) => item !== field)
        : [...previous, field]
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Select or deselect a skill

  function handleSkillToggle(skillName) {
    setSkills((previous) =>
      previous.map((skill) =>
        skill.skill_name === skillName &&
        !skill.already_exists
          ? { ...skill, selected: !skill.selected }
          : skill
      )
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Update skill proficiency

  function handleProficiencyChange(skillName, proficiency) {
    setSkills((previous) =>
      previous.map((skill) =>
        skill.skill_name === skillName &&
        !skill.already_exists
          ? { ...skill, proficiency }
          : skill
      )
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Remove an extracted skill

  function handleRemoveSkill(skillName) {
    setSkills((previous) =>
      previous.filter(
        (skill) =>
          skill.skill_name !== skillName ||
          skill.already_exists
      )
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Add a missing skill manually

  function handleAddSkill() {
    setLocalError('')

    const skillName = newSkill
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()

    if (!skillName) {
      setLocalError('Please enter a skill name.')
      return
    }

    if (skillName.length > 100) {
      setLocalError(
        'Skill name must not exceed 100 characters.'
      )
      return
    }

    if (
      skills.some(
        (skill) =>
          skill.skill_name.toLowerCase() === skillName
      )
    ) {
      setLocalError('This skill is already in the list.')
      return
    }

    if (skills.length >= 100) {
      setLocalError('A maximum of 100 skills is allowed.')
      return
    }

    setSkills((previous) => [
      ...previous,
      {
        skill_name: skillName,
        proficiency: 'BEGINNER',
        already_exists: false,
        selected: true,
      },
    ])

    setNewSkill('')
    setConfirmed(false)
  }

  // Select or deselect all new skills

  function handleSelectAll(selected) {
    setSkills((previous) =>
      previous.map((skill) =>
        skill.already_exists
          ? skill
          : { ...skill, selected }
      )
    )

    setConfirmed(false)
    setLocalError('')
  }

  // Prepare confirmed import data

  function handleSubmit(e) {
    e.preventDefault()

    if (loading || !confirmed) return

    setLocalError('')

    const graduationYear =
      profile.graduation_year === ''
        ? null
        : Number(profile.graduation_year)

    if (
      graduationYear !== null &&
      (
        !Number.isInteger(graduationYear) ||
        graduationYear < 1900 ||
        graduationYear > 2100
      )
    ) {
      setLocalError(
        'Please enter a valid graduation year.'
      )
      return
    }

    const profileData = {
      full_name: profile.full_name.trim(),
      college: profile.college.trim(),
      graduation_year: graduationYear,
      target_role: profile.target_role.trim(),
    }

    const selectedSkills = skills
      .filter(
        (skill) =>
          skill.selected && !skill.already_exists
      )
      .map((skill) => ({
        skill_name: skill.skill_name,
        proficiency: skill.proficiency,
      }))

    const hasProfileData = Object.values(
      profileData
    ).some(
      (value) => value !== '' && value !== null
    )

    if (!hasProfileData && selectedSkills.length === 0) {
      setLocalError(
        'Please provide profile information or select at least one skill.'
      )
      return
    }

    onImport({
      profile: profileData,
      skills: selectedSkills,
      overwrite_fields: overwriteFields.filter(
        canOverwriteField
      ),
      confirmed: true,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* Review Header */}

      <section className="bg-carbon-card border border-carbon-border rounded-panel  p-4 md:p-6">

        <div className="flex items-start gap-3">

          <CheckCircle2
            size={26}
            className="text-success shrink-0"
          />

          <div>
            <h3 className="text-xl font-bold text-resume">
              Review Resume Information
            </h3>

            <p className="text-sm text-foreground-muted mt-2">
              Review and correct the information extracted
              from your resume before importing it.
            </p>
          </div>

        </div>

      </section>


      {/* Profile Information */}

      <section className="rounded-panel border border-carbon-border bg-carbon-card p-5 sm:p-6">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-panel bg-resume-soft p-3">
            <UserRound className="h-5 w-5 text-resume" />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Profile Information
            </h3>

            <p className="text-sm text-foreground-muted">
              Compare your current and extracted information.
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

          {PROFILE_FIELDS.map((item) => {
            const currentValue = normalizeProfileValue(
              item.field,
              currentProfile[item.field]
            )

            const newValue = normalizeProfileValue(
              item.field,
              profile[item.field]
            )

            const canOverwrite = canOverwriteField(
              item.field
            )

            const isApproved = overwriteFields.includes(
              item.field
            )

            return (
              <div
                key={item.field}
                className="rounded-panel border border-carbon-border p-4"
              >

                <label
                  htmlFor={`resume-${item.field}`}
                  className="mb-3 block text-sm font-semibold text-foreground"
                >
                  {item.label}
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div>
                    <p className="mb-1.5 text-xs font-medium text-foreground-muted">
                      Current value
                    </p>

                    <div className="min-h-11 break-words rounded-control border border-carbon-border bg-carbon-elevated px-3 py-2.5 text-sm text-foreground-muted">
                      {currentValue || 'Not provided'}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-medium text-foreground-muted">
                      Extracted value
                    </p>

                    <input
                      id={`resume-${item.field}`}
                      type={item.type || 'text'}
                      value={profile[item.field]}
                      maxLength={item.maxLength}
                      min={item.min}
                      max={item.max}
                      disabled={loading}
                      onChange={(event) =>
                        handleProfileChange(
                          item.field,
                          event.target.value
                        )
                      }
                      className="w-full rounded-control border border-carbon-border bg-carbon-card px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-resume focus:ring-2 focus:ring-resume/20 disabled:opacity-60"
                    />
                  </div>

                </div>

                {canOverwrite ? (

                  <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-control bg-resume-soft p-3">

                    <input
                      type="checkbox"
                      checked={isApproved}
                      disabled={loading}
                      onChange={() =>
                        handleOverwriteToggle(item.field)
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 accent-resume"
                    />

                    <span className="text-sm text-foreground">
                      Replace existing {item.label.toLowerCase()}
                    </span>

                  </label>

                ) : currentValue && currentValue === newValue ? (

                  <div className="mt-3 flex items-center gap-2 text-xs text-success">

                    <CheckCircle2 className="h-4 w-4 shrink-0" />

                    Already matches your profile

                  </div>

                ) : !currentValue && newValue ? (

                  <p className="mt-3 text-xs text-foreground-muted">
                    This empty profile field will be filled.
                  </p>

                ) : (

                  <p className="mt-3 text-xs text-foreground-muted">
                    No new value to import.
                  </p>

                )}

              </div>
            )
          })}

        </div>

        <div className="mt-5 flex items-start gap-3 rounded-panel bg-resume-soft p-4">

          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-resume" />

          <div>
            <p className="text-sm font-semibold text-foreground">
              {overwriteFields.filter(canOverwriteField).length}
              {' '}profile replacements approved
            </p>

            <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
              Empty profile fields will be filled automatically
              when you confirm the import. Existing information
              will only be replaced when explicitly approved.
              Your username, email and existing skill proficiency
              levels will remain unchanged.
            </p>
          </div>

        </div>

      </section>


      {/* Technical Skills */}

      <section className="bg-carbon-card border border-carbon-border rounded-panel  p-4 md:p-6">

        <div className="flex items-center gap-3 mb-5">

          <div className="rounded-panel bg-resume-soft p-3">
            <Layers className="h-5 w-5 text-resume" />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Technical Skills
            </h3>

            <p className="text-sm text-foreground-muted">
              Select the skills you want to import and review
              their proficiency levels.
            </p>
          </div>

        </div>

        {/* Skill Summary */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">

          <div className="rounded-panel bg-carbon-elevated border border-carbon-border p-4">
            <p className="text-xs text-foreground-muted">
              Total Skills
            </p>

            <p className="text-2xl font-bold text-resume mt-1">
              {skills.length}
            </p>
          </div>

          <div className="rounded-panel bg-resume-soft border border-carbon-border p-4">
            <p className="text-xs text-foreground-muted">
              Selected Skills
            </p>

            <p className="text-2xl font-bold text-resume mt-1">
              {selectedCount}
            </p>
          </div>

          <div className="rounded-panel bg-carbon-elevated border border-carbon-border p-4">
            <p className="text-xs text-foreground-muted">
              Already Existing
            </p>

            <p className="text-2xl font-bold text-resume mt-1">
              {existingCount}
            </p>
          </div>

        </div>

        {/* Select All Controls */}

        <div className="flex flex-wrap items-center gap-3 mb-4">

          <button
            type="button"
            disabled={
              loading ||
              skills.every(
                (skill) =>
                  skill.already_exists || skill.selected
              )
            }
            onClick={() => handleSelectAll(true)}
            className="rounded-control border border-carbon-border px-4 py-2 text-sm font-medium text-resume hover:bg-carbon-elevated disabled:opacity-50"
          >
            Select All
          </button>

          <button
            type="button"
            disabled={loading || selectedCount === 0}
            onClick={() => handleSelectAll(false)}
            className="rounded-control border border-carbon-border px-4 py-2 text-sm font-medium text-resume hover:bg-carbon-elevated disabled:opacity-50"
          >
            Deselect All
          </button>

        </div>

        {/* Skill List */}

        <div className="space-y-3 max-h-112 overflow-y-auto pr-1">

          {skills.length === 0 ? (

            <div className="rounded-panel border border-dashed border-carbon-border p-6 text-center text-sm text-foreground-muted">
              No skills available. You can add skills manually below.
            </div>

          ) : (

            skills.map((skill) => (

              <div
                key={skill.skill_name}
                className={`flex flex-col gap-3 rounded-panel border border-carbon-border p-3 sm:flex-row sm:items-center ${
                  skill.already_exists
                    ? 'bg-carbon-elevated'
                    : 'bg-carbon-card'
                }`}
              >

                <div className="flex min-w-0 flex-1 items-center gap-3">

                  <input
                    type="checkbox"
                    aria-label={`Select ${skill.skill_name}`}
                    checked={
                      !skill.already_exists &&
                      Boolean(skill.selected)
                    }
                    disabled={
                      loading || skill.already_exists
                    }
                    onChange={() =>
                      handleSkillToggle(skill.skill_name)
                    }
                    className="h-4 w-4 shrink-0 accent-resume disabled:opacity-50"
                  />

                  <div className="min-w-0">

                    <p className="break-words text-sm font-semibold text-foreground">
                      {skill.skill_name}
                    </p>

                    {skill.already_exists && (

                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-foreground-muted">

                        <ShieldCheck size={14} />

                        Already in your skills

                      </span>

                    )}

                  </div>

                </div>

                <div className="flex items-center gap-2">

                  <select
                    aria-label={`Proficiency for ${skill.skill_name}`}
                    value={skill.proficiency}
                    disabled={
                      loading ||
                      skill.already_exists ||
                      !skill.selected
                    }
                    onChange={(event) =>
                      handleProficiencyChange(
                        skill.skill_name,
                        event.target.value
                      )
                    }
                    className="min-w-0 flex-1 rounded-control border border-carbon-border bg-carbon-card px-3 py-2 text-xs font-medium text-resume disabled:opacity-60 sm:flex-none"
                  >

                    {PROFICIENCY_LEVELS.map((level) => (

                      <option
                        key={level}
                        value={level}
                      >
                        {level.charAt(0) +
                          level.slice(1).toLowerCase()}
                      </option>

                    ))}

                  </select>

                  <button
                    type="button"
                    aria-label={`Remove ${skill.skill_name}`}
                    title={
                      skill.already_exists
                        ? 'Existing skills are protected'
                        : 'Remove skill'
                    }
                    disabled={
                      loading || skill.already_exists
                    }
                    onClick={() =>
                      handleRemoveSkill(skill.skill_name)
                    }
                    className="shrink-0 rounded-control p-2 text-foreground-muted transition hover:bg-danger-soft hover:text-danger disabled:opacity-30"
                  >

                    <X size={18} />

                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* Add Missing Skill */}

        <div className="mt-5 border-t border-carbon-border pt-5">

          <label
            htmlFor="new-resume-skill"
            className="mb-2 block text-sm font-semibold text-resume"
          >
            Add a Missing Skill
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">

            <input
              id="new-resume-skill"
              type="text"
              value={newSkill}
              maxLength={100}
              disabled={loading}
              placeholder="e.g. Docker, PostgreSQL, TypeScript"
              onChange={(event) =>
                setNewSkill(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()

                  if (!loading) {
                    handleAddSkill()
                  }
                }
              }}
              className="min-w-0 flex-1 rounded-panel border border-carbon-border bg-carbon-card px-4 py-3 text-sm text-resume outline-none focus:border-resume disabled:opacity-60"
            />

            <button
              type="button"
              disabled={loading}
              onClick={handleAddSkill}
              className="flex items-center justify-center gap-2 rounded-panel bg-resume px-5 py-3 text-sm font-semibold text-carbon hover:bg-resume/85 disabled:opacity-50"
            >

              <Plus size={18} />

              Add Skill

            </button>

          </div>

          <p className="mt-2 text-xs text-foreground-muted">
            Manually added skills start at Beginner proficiency.
            You can change their proficiency before importing.
          </p>

        </div>

        {/* Existing Skill Protection Notice */}

        <div className="mt-5 flex items-start gap-3 rounded-panel bg-resume-soft p-4">

          <ShieldCheck className="h-5 w-5 shrink-0 text-resume" />

          <p className="text-xs leading-relaxed text-foreground-muted">
            Skills already present in your profile are protected.
            Their existing proficiency levels will not be changed
            during the resume import.
          </p>

        </div>

      </section>


      {/* Final Confirmation */}

      <section className="bg-carbon-card border border-carbon-border rounded-panel  p-4 md:p-6 space-y-5">

        <h3 className="text-xl font-bold text-resume">
          Confirm Import
        </h3>

        <label className="flex items-start gap-3">

          <input
            type="checkbox"
            checked={confirmed}
            disabled={loading}
            onChange={(e) =>
              setConfirmed(e.target.checked)
            }
            className="w-4 h-4 mt-1 accent-resume shrink-0"
          />

          <span className="text-sm text-foreground-muted">
            I have reviewed the profile information,
            approved profile replacements and selected
            skills, and I confirm this import.
          </span>

        </label>

        {(localError || error) && (

          <div
            role="alert"
            className="bg-danger-soft border border-danger/20 text-danger rounded-panel p-4 text-sm"
          >
            {localError || error}
          </div>

        )}

        <div className="flex flex-col sm:flex-row gap-3">

          <button
            type="button"
            disabled={loading}
            onClick={onBack}
            className="flex items-center justify-center gap-2 border border-carbon-border rounded-panel px-5 py-3 font-medium text-resume hover:bg-carbon-elevated disabled:opacity-50"
          >

            <ArrowLeft size={18} />

            Upload Another Resume

          </button>

          <button
            type="submit"
            disabled={!confirmed || loading}
            className="flex items-center justify-center gap-2 bg-resume hover:bg-resume/85 text-carbon rounded-panel px-6 py-3 font-semibold disabled:opacity-50"
          >

            {loading ? (

              <>
                <LoaderCircle
                  size={19}
                  className="animate-spin motion-reduce:animate-none"
                />

                Importing...
              </>

            ) : (

              <>
                <CheckCircle2 size={19} />

                Import Profile &amp; {selectedCount} Skills
              </>

            )}

          </button>

        </div>

      </section>

    </form>
  )
}

export default ResumePreview
