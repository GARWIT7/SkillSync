
function SkillList({ title, skills, type, emptyMessage }) {

  const styles = {
    matched: 'bg-success-soft text-success border-success/20',
    missing: 'bg-danger-soft text-danger border-danger/20',
    preferred: 'bg-interview-soft text-interview border-interview/20'
  }

  return (
    <div className="bg-carbon-card border border-carbon-border rounded-panel  p-5">

      <div className="flex justify-between items-center mb-4">

        <h3 className="text-lg font-semibold text-foreground">
          {title}
        </h3>

        <span className="text-sm text-foreground-muted">
          {skills.length} skills
        </span>

      </div>

      {skills.length === 0 ? (

        <p className="text-sm text-foreground-muted">
          {emptyMessage}
        </p>

      ) : (

        <div className="flex flex-wrap gap-2">

          {skills.map((skill) => (
            <span
              key={skill}
              className={`px-3 py-2 rounded-control border text-sm font-medium ${styles[type]}`}
            >
              {skill}
            </span>
          ))}

        </div>

      )}

    </div>
  )
}

export default SkillList
