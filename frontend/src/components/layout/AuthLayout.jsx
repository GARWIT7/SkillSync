import {
  GraduationCap,
  BriefcaseBusiness,
  Sparkles,
  FileText,
  Target,
} from 'lucide-react'

const features = [
  {
    icon: BriefcaseBusiness,
    title: 'Application Tracking',
    description: 'Manage your career opportunities.',
    color: 'bg-application-soft text-application',
  },
  {
    icon: Sparkles,
    title: 'AI Skill Analysis',
    description: 'Discover and close your skill gaps.',
    color: 'bg-ai-soft text-ai',
  },
  {
    icon: FileText,
    title: 'Intelligent Resume Import',
    description: 'Turn your resume into actionable skills.',
    color: 'bg-resume-soft text-resume',
  },
  {
    icon: Target,
    title: 'Career Growth',
    description: 'Build skills and track your progress.',
    color: 'bg-success-soft text-success',
  },
]

export default function AuthLayout({
  title,
  description,
  children,
  footer,
  wide = false,
}) {
  return (
    <div className="carbon-theme min-h-dvh grid lg:grid-cols-2">

      {/* Branding Panel */}

      <section className="hidden lg:flex relative overflow-hidden flex-col justify-between bg-carbon-card border-r border-carbon-border p-12 xl:p-16">

        <div
          aria-hidden="true"
          className="absolute -top-40 -left-40 size-96 rounded-full bg-brand/10 blur-[120px] pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 size-80 rounded-full bg-ai/5 blur-[100px] pointer-events-none"
        />

        <div className="relative flex items-center gap-3">
          <div className="size-12 rounded-xl bg-brand text-brand-foreground flex items-center justify-center">
            <GraduationCap size={28} />
          </div>

          <div>
            <p className="text-2xl font-bold tracking-tight">
              Skill<span className="text-brand">Sync</span>
            </p>

            <p className="text-xs text-foreground-muted">
              Career workspace
            </p>
          </div>
        </div>

        <div className="relative py-12">

          <span className="inline-flex rounded-full bg-brand-soft text-brand px-4 py-2 text-xs font-semibold">
            YOUR AI-POWERED CAREER COMPANION
          </span>

          <h2 className="mt-6 text-4xl xl:text-5xl font-bold tracking-tight leading-tight">
            Build skills.
            <br />
            Unlock your{' '}
            <span className="text-brand">
              potential.
            </span>
          </h2>

          <p className="mt-5 max-w-lg text-foreground-muted leading-relaxed">
            Everything you need to manage your applications,
            improve your skills and prepare for your next
            career opportunity.
          </p>

          <div className="mt-10 space-y-6">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className={`size-12 rounded-xl flex items-center justify-center shrink-0 ${feature.color}`}>
                    <Icon size={23} aria-hidden="true" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-sm">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-sm text-foreground-muted">
                      {feature.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="relative text-xs text-foreground-subtle">
          SkillSync · Your career. Your next move.
        </p>
      </section>

      {/* Authentication Panel */}

      <main className="flex items-center justify-center p-5 sm:p-10 lg:p-12">

        <div className={`w-full carbon-fade-in ${wide ? 'max-w-xl' : 'max-w-md'}`}>

          {/* Mobile Branding */}

          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="size-11 rounded-xl bg-brand text-brand-foreground flex items-center justify-center">
              <GraduationCap size={25} />
            </div>

            <p className="text-2xl font-bold">
              Skill<span className="text-brand">Sync</span>
            </p>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {title}
            </h1>

            <p className="mt-3 text-sm text-foreground-muted leading-relaxed">
              {description}
            </p>
          </div>

          {children}

          {footer && (
            <div className="mt-8 text-center text-sm text-foreground-muted">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}