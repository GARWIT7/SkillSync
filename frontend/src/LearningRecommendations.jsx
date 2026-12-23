
function LearningRecommendations({ recommendations }) {

  const priorityStyles = {
    HIGH: 'bg-danger-soft text-danger',
    MEDIUM: 'bg-interview-soft text-interview'
  }

  const learningTypes = {
    skill_transition: 'Skill Transition',
    new_skill: 'New Skill',
    optional_skill: 'Optional Skill'
  }

  return (
    <section className="bg-carbon-card border border-carbon-border rounded-panel  p-5">

      <h3 className="text-lg font-semibold text-foreground">
        Personalized Learning Roadmap
      </h3>

      <p className="text-sm text-foreground-muted mt-2 mb-5">
        Prioritize your learning based on job requirements
        and existing knowledge.
      </p>

      {recommendations.length === 0 && (
        <p className="text-sm text-foreground-muted">
          No additional learning recommendations.
        </p>
      )}

      <div className="space-y-4">

        {recommendations.map((item, index) => (

          <div
            key={item.skill}
            className="border border-carbon-border rounded-control p-4"
          >

            <div className="flex items-start justify-between gap-3">

              <div className="flex items-center gap-3">

                <span className="w-8 h-8 rounded-full bg-learning-soft text-learning flex items-center justify-center font-semibold">
                  {index + 1}
                </span>

                <h4 className="font-semibold text-foreground">
                  {item.skill}
                </h4>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${priorityStyles[item.priority] || 'bg-carbon-elevated text-foreground'}`}
              >
                {item.priority} Priority
              </span>

            </div>

            <p className="text-xs font-medium text-learning mt-3">
              {learningTypes[item.learning_type] || item.learning_type}
            </p>

            <p className="text-sm text-foreground-muted mt-2 leading-relaxed">
              {item.recommendation}
            </p>

          </div>

        ))}

      </div>

    </section>
  )
}

export default LearningRecommendations
