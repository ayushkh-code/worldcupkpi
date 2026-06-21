import { APP_NAME, APP_LOGO } from '../constants/defaults'
import { CreatorCredit } from './CreatorCredit'
import { TournamentProgressBar } from './TournamentProgressBar'
import type { TournamentProgress } from '../utils/progress'

interface LayoutProps {
  children: React.ReactNode
  subtitle?: string
  wide?: boolean
  progress?: TournamentProgress | null
}

export function Layout({
  children,
  subtitle,
  wide = false,
  progress,
}: LayoutProps) {
  return (
    <div className="min-h-svh bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 py-4 backdrop-blur-sm">
        <div className={`mx-auto ${wide ? 'max-w-7xl' : 'max-w-3xl'}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 text-lg font-black text-slate-900">
                {APP_LOGO}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-white sm:text-xl">
                  {APP_NAME}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-slate-400 sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <CreatorCredit />
          </div>
        </div>
      </header>

      {progress && <TournamentProgressBar progress={progress} />}

      <main
        className={`mx-auto px-4 py-6 pb-12 ${wide ? 'max-w-7xl' : 'max-w-3xl'}`}
      >
        {children}
      </main>
    </div>
  )
}
