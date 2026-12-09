
function LearningRecommendations({ recommendations }) {

  const priorityStyles = {
    HIGH: 'bg-red-50 text-red-700',
    MEDIUM: 'bg-amber-50 text-amber-700'
  }

  const learningTypes = {
    skill_transition: 'Skill Transition',
    new_skill: 'New Skill',
    optional_skill: 'Optional Skill'
  }

  return (
    <section className="bg-white rounded-xl shadow-sm p-5">

      <h3 className="text-lg font-semibold text-slate-800">
        Personalized Learning Roadmap
      </h3>

      <p className="text-sm text-slate-500 mt-2 mb-5">
        Prioritize your learning based on job requirements
        and existing knowledge.
      </p>

      {recommendations.length === 0 && (
        <p className="text-sm text-slate-500">
          No additional learning recommendations.
        </p>
      )}

      <div className="space-y-4">

        {recommendations.map((item, index) => (

          <div
            key={item.skill}
            className="border border-slate-200 rounded-lg p-4"
          >

            <div className="flex items-start justify-between gap-3">

              <div className="flex items-center gap-3">

                <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-semibold">
                  {index + 1}
                </span>

                <h4 className="font-semibold text-slate-800">
                  {item.skill}
                </h4>

              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${priorityStyles[item.priority] || 'bg-slate-100 text-slate-700'}`}
              >
                {item.priority} Priority
              </span>

            </div>

            <p className="text-xs font-medium text-blue-600 mt-3">
              {learningTypes[item.learning_type] || item.learning_type}
            </p>

            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {item.recommendation}
            </p>

          </div>

        ))}

      </div>

    </section>
  )
}

export default LearningRecommendations
