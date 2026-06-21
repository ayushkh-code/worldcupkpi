import { motion } from 'framer-motion'
import type { Category, Margin, Parameter } from '../types/tournament'

const DEFAULT_MARGIN: Margin = 'narrow'

interface MatchCardProps {
  home: Parameter
  away: Parameter
  homeCategory: Category
  awayCategory: Category
  stageLabel: string
  allowDraw?: boolean
  onSubmit: (result: {
    winnerId?: string
    margin?: Margin
    isDraw?: boolean
  }) => void
}

export function MatchCard({
  home,
  away,
  homeCategory,
  awayCategory,
  stageLabel,
  allowDraw = true,
  onSubmit,
}: MatchCardProps) {
  const handleWinnerPick = (id: string) => {
    onSubmit({ winnerId: id, margin: DEFAULT_MARGIN })
  }

  const handleDraw = () => {
    onSubmit({ isDraw: true })
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <span className="inline-block rounded-full bg-slate-700 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
          {stageLabel}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-4"
      >
        <p className="text-center text-[1.26rem] font-bold text-slate-300 sm:text-[1.44rem]">
          Which do you care about more?
        </p>

        <button
          type="button"
          onClick={() => handleWinnerPick(home.id)}
          className="group w-full rounded-2xl border-2 border-slate-600 bg-slate-800/80 p-5 text-left transition hover:border-cyan-400 hover:bg-slate-800 active:scale-[0.98]"
        >
          <span
            className="mb-1 inline-block rounded px-2 py-0.5 text-xs font-bold text-slate-900"
            style={{ backgroundColor: homeCategory.color }}
          >
            Group {homeCategory.letter}
          </span>
          <p className="text-xl font-black text-white group-hover:text-cyan-300">
            {home.name}
          </p>
        </button>

        <div className="flex items-center justify-center">
          <span className="rounded-full bg-slate-700 px-4 py-1 text-sm font-black text-slate-400">
            VS
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleWinnerPick(away.id)}
          className="group w-full rounded-2xl border-2 border-slate-600 bg-slate-800/80 p-5 text-left transition hover:border-emerald-400 hover:bg-slate-800 active:scale-[0.98]"
        >
          <span
            className="mb-1 inline-block rounded px-2 py-0.5 text-xs font-bold text-slate-900"
            style={{ backgroundColor: awayCategory.color }}
          >
            Group {awayCategory.letter}
          </span>
          <p className="text-xl font-black text-white group-hover:text-emerald-300">
            {away.name}
          </p>
        </button>

        {allowDraw && (
          <button
            type="button"
            onClick={handleDraw}
            className="w-full rounded-xl border border-dashed border-slate-600 py-3 text-sm font-semibold text-slate-400 transition hover:border-slate-400 hover:text-slate-200"
          >
            Draw (1-1)
          </button>
        )}
      </motion.div>
    </div>
  )
}
