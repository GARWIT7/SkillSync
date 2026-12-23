
function SemanticMatches({ relatedSkills, status }) {

  return (
    <section className="bg-carbon-card border border-carbon-border rounded-panel  p-5">

      <h3 className="text-lg font-semibold text-foreground">
        Semantic Skill Matches
      </h3>

      <p className="text-sm text-foreground-muted mt-2 mb-5">
        Discover how your existing skills relate to missing
        job requirements.
      </p>

      {status === 'unavailable' && (
        <div className="bg-interview-soft text-interview rounded-control p-3 mb-4">
          Semantic analysis is temporarily unavailable.
          Exact skill matching is still valid.
          Related matches may be incomplete.
        </div>
      )}

      {status === 'not_needed' && (
        <p className="text-sm text-foreground-muted">
          Semantic analysis was not required.
        </p>
      )}

      {status === 'not_run' && (
        <p className="text-sm text-foreground-muted">
          Semantic analysis was not performed.
        </p>
      )}

      {status === 'completed' && relatedSkills.length === 0 && (
        <p className="text-sm text-foreground-muted">
          No related skills were identified.
        </p>
      )}

      <div className="space-y-4">

        {relatedSkills.map((item) => {

          const similarity = Math.round(item.similarity * 100)

          return (
            <div
              key={item.required_skill}
              className="border border-carbon-border rounded-control p-4"
            >

              <div className="flex justify-between items-center gap-3">

                <h4 className="font-semibold text-foreground">
                  {item.required_skill}
                </h4>

                <span className="font-bold text-ai">
                  {similarity}%
                </span>

              </div>

              <p className="text-sm text-foreground-muted mt-2">
                Related existing skill: {item.user_skill}
              </p>

              <div className="w-full h-2 bg-carbon-elevated rounded-full mt-4">

                <div
                  className="h-full bg-ai rounded-full"
                  style={{ width: `${similarity}%` }}
                />

              </div>

              <p className="text-xs text-foreground-muted mt-2">
                Semantic similarity
              </p>

            </div>
          )
        })}

      </div>

      <p className="text-xs text-foreground-muted mt-5">
        Related skills indicate transferable knowledge,
        not equivalent expertise.
      </p>

    </section>
  )
}

export default SemanticMatches
