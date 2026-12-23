import {
  Target,
  CheckCircle,
  CircleAlert,
  Sparkles,
} from 'lucide-react'

import Card from './components/ui/Card'
import Badge from './components/ui/Badge'

import SkillList from './SkillList'
import SemanticMatches from './SemanticMatches'
import LearningRecommendations from './LearningRecommendations'

function AnalyzerResult({ analysis }) {
  const rawScore = Number(analysis.match_score)

  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, rawScore))
    : 0

  const requiredSkills = analysis.required_skills || []
  const matchedSkills = analysis.matched_skills || []
  const preferredSkills = analysis.preferred_skills || []
  const relatedSkills = analysis.related_skills || []
  const recommendations = analysis.recommendations || []
  const missingSkills = analysis.missing_skills || []

  const radius = 62
  const circumference = 2 * Math.PI * radius

  const statistics = [
    {
      label: 'Required Skills',
      value: requiredSkills.length,
      icon: Target,
      color: 'text-ai',
      background: 'bg-ai-soft',
    },
    {
      label: 'Matched Skills',
      value: matchedSkills.length,
      icon: CheckCircle,
      color: 'text-success',
      background: 'bg-success-soft',
    },
    {
      label: 'Missing Skills',
      value: missingSkills.length,
      icon: CircleAlert,
      color: 'text-danger',
      background: 'bg-danger-soft',
    },
  ]

  return (
    <section className="space-y-6 carbon-fade-in">

      {/* Alignment Score */}

      <Card padding="lg">
        <div className="flex flex-col sm:flex-row items-center gap-6 md:gap-10">

          <div
            role="progressbar"
            aria-label="Skill alignment score"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative size-44 shrink-0"
          >
            <svg
              viewBox="0 0 160 160"
              className="size-full"
              aria-hidden="true"
            >
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="var(--color-carbon-elevated)"
                strokeWidth="12"
              />

              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="var(--color-ai)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={
                  circumference -
                  (score / 100) * circumference
                }
                transform="rotate(-90 80 80)"
                className="transition-all duration-700 motion-reduce:transition-none"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-4xl font-bold text-ai">
                {score}%
              </span>

              <span className="text-xs text-foreground-muted mt-1">
                Skill Alignment
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left">

            <Badge variant="ai">
              <Sparkles size={14} aria-hidden="true" />
              Analysis Results
            </Badge>

            <h2 className="mt-4 text-2xl font-bold break-words">
              {analysis.job_title}
            </h2>

            <p className="mt-3 text-foreground-muted text-sm leading-relaxed">
              You match {matchedSkills.length} out of{' '}
              {requiredSkills.length} required skills.
            </p>

            <p className="mt-3 text-xs text-foreground-muted">
              This score reflects exact required skill matching.
              Related skills are evaluated separately.
            </p>
          </div>
        </div>
      </Card>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {statistics.map((item) => {
          const Icon = item.icon

          return (
            <Card
              key={item.label}
              padding="lg"
              hover
            >
              <div className="flex items-center justify-between gap-3">

                <p className="text-sm text-foreground-muted">
                  {item.label}
                </p>

                <div className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${item.background} ${item.color}`}>
                  <Icon size={22} aria-hidden="true" />
                </div>
              </div>

              <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </Card>
          )
        })}
      </div>

      {/* Skill Breakdown */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <SkillList
          title="Matched Skills"
          skills={matchedSkills}
          type="matched"
          emptyMessage="No required skills matched yet."
        />

        <SkillList
          title="Missing Skills"
          skills={missingSkills}
          type="missing"
          emptyMessage="You have all the required skills!"
        />
      </div>

      <SkillList
        title="Preferred Skills"
        skills={preferredSkills}
        type="preferred"
        emptyMessage="No preferred skills were identified."
      />

      <SemanticMatches
        relatedSkills={relatedSkills}
        status={analysis.semantic_status}
      />

      <LearningRecommendations
        recommendations={recommendations}
      />
    </section>
  )
}

export default AnalyzerResult