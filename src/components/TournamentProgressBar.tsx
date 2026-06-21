import type { TournamentProgress } from '../utils/progress'

interface TournamentProgressBarProps {
  progress: TournamentProgress
}

export function TournamentProgressBar({ progress }: TournamentProgressBarProps) {
  const { currentMatch, totalMatches, stageLabel } = progress
  const pct =
    totalMatches === 0
      ? 0
      : Math.min(100, Math.max(0, ((currentMatch - 1) / totalMatches) * 100))

  return (
    <div className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-900/95 px-4 py-2.5 backdrop-blur-md">
      <div className="mx-auto max-w-7xl">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-slate-300">
            Match {currentMatch} of {totalMatches}
          </span>
          <span className="text-slate-500">{stageLabel}</span>
        </div>
        <div className="relative h-3 rounded-full bg-slate-800">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500/40 to-emerald-500/40 transition-all duration-500"
            style={{ width: `${Math.min(100, pct + 100 / totalMatches)}%` }}
          />
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-sm transition-all duration-500"
            style={{ left: `${Math.min(96, Math.max(4, pct + 100 / totalMatches / 2))}%` }}
            aria-hidden
          >
            ⚽
          </div>
        </div>
      </div>
    </div>
  )
}
