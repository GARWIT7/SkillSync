
function SemanticMatches({ relatedSkills, status }) {

  return (
    <section className="bg-white rounded-xl shadow-sm p-5">

      <h3 className="text-lg font-semibold text-slate-800">
        Semantic Skill Matches
      </h3>

      <p className="text-sm text-slate-500 mt-2 mb-5">
        Discover how your existing skills relate to missing
        job requirements.
      </p>

      {status === 'unavailable' && (
        <div className="bg-amber-50 text-amber-700 rounded-lg p-3 mb-4">
          Semantic analysis is temporarily unavailable.
          Exact skill matching is still valid.
          Related matches may be incomplete.
        </div>
      )}

      {status === 'not_needed' && (
        <p className="text-sm text-slate-500">
          Semantic analysis was not required.
        </p>
      )}

      {status === 'not_run' && (
        <p className="text-sm text-slate-500">
          Semantic analysis was not performed.
        </p>
      )}

      {status === 'completed' && relatedSkills.length === 0 && (
        <p className="text-sm text-slate-500">
          No related skills were identified.
        </p>
      )}

      <div className="space-y-4">

        {relatedSkills.map((item) => {

          const similarity = Math.round(item.similarity * 100)

          return (
            <div
              key={item.required_skill}
              className="border border-slate-200 rounded-lg p-4"
            >

              <div className="flex justify-between items-center gap-3">

                <h4 className="font-semibold text-slate-800">
                  {item.required_skill}
                </h4>

                <span className="font-bold text-blue-600">
                  {similarity}%
                </span>

              </div>

              <p className="text-sm text-slate-500 mt-2">
                Related existing skill: {item.user_skill}
              </p>

              <div className="w-full h-2 bg-slate-200 rounded-full mt-4">

                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${similarity}%` }}
                />

              </div>

              <p className="text-xs text-slate-500 mt-2">
                Semantic similarity
              </p>

            </div>
          )
        })}

      </div>

      <p className="text-xs text-slate-500 mt-5">
        Related skills indicate transferable knowledge,
        not equivalent expertise.
      </p>

    </section>
  )
}

export default SemanticMatches
