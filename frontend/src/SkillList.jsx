
function SkillList({ title, skills, type, emptyMessage }) {

  const styles = {
    matched: 'bg-green-50 text-green-700 border-green-200',
    missing: 'bg-red-50 text-red-700 border-red-200',
    preferred: 'bg-amber-50 text-amber-700 border-amber-200'
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-5">

      <div className="flex justify-between items-center mb-4">

        <h3 className="text-lg font-semibold text-slate-800">
          {title}
        </h3>

        <span className="text-sm text-slate-500">
          {skills.length} skills
        </span>

      </div>

      {skills.length === 0 ? (

        <p className="text-sm text-slate-500">
          {emptyMessage}
        </p>

      ) : (

        <div className="flex flex-wrap gap-2">

          {skills.map((skill) => (
            <span
              key={skill}
              className={`px-3 py-2 rounded-lg border text-sm font-medium ${styles[type]}`}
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
