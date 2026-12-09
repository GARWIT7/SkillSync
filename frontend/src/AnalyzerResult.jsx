import SkillList from './SkillList'
import SemanticMatches from './SemanticMatches'
import LearningRecommendations from './LearningRecommendations'



function AnalyzerResult({ analysis }) {

  const score = analysis.match_score

  const requiredSkills = analysis.required_skills || []
  const matchedSkills = analysis.matched_skills || []
  const preferredSkills = analysis.preferred_skills || []
  const relatedSkills = analysis.related_skills || []
  const recommendations = analysis.recommendations || []
  const missingSkills = analysis.missing_skills || []

  return (
    <section className="space-y-6">

      <div className="bg-white rounded-xl shadow-sm p-6">

        <h3 className="text-xl font-bold text-slate-800">
          Analysis Results
        </h3>

        <p className="text-slate-500 mt-2">
          {analysis.job_title}
        </p>

        <div className="mt-6">

          <div className="flex justify-between items-center mb-2">

            <span className="font-medium text-slate-700">
              Skill Alignment Score
            </span>

            <span className="text-3xl font-bold text-blue-600">
              {score}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Skill alignment score"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-4 bg-slate-200 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-700"
              style={{ width: `${score}%` }}
            />
          </div>

          <p className="text-sm text-slate-500 mt-3">
            You match {matchedSkills.length} out of{' '}
            {requiredSkills.length} required skills.
          </p>

        </div>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500">
            Required Skills
          </p>
          <h4 className="text-3xl font-bold text-slate-800 mt-2">
            {requiredSkills.length}
          </h4>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500">
            Matched Skills
          </p>
          <h4 className="text-3xl font-bold text-green-600 mt-2">
            {matchedSkills.length}
          </h4>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500">
            Missing Skills
          </p>
          <h4 className="text-3xl font-bold text-red-600 mt-2">
            {missingSkills.length}
          </h4>
        </div>

      </div>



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
