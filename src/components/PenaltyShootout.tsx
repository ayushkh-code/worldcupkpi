import { motion } from 'framer-motion'
import type { Parameter } from '../types/tournament'
import { getParameterName } from '../utils/rankings'

interface PenaltyShootoutProps {
  home: Parameter
  away: Parameter
  parameters: Parameter[]
  onSubmit: (winnerId: string) => void
}

export function PenaltyShootout({ home, away, parameters, onSubmit }: PenaltyShootoutProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-2xl border border-red-500/40 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="text-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="mb-3 text-5xl"
          >
            ⚽
          </motion.div>
          <div className="text-xs font-bold uppercase tracking-widest text-red-400">
            Penalty Shootout
          </div>
          <h3 className="mt-1 text-xl font-black text-white">
            No draws in knockouts!
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Pick who wins the shootout
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={() => onSubmit(home.id)}
            className="w-full rounded-xl border-2 border-slate-600 bg-slate-800 py-4 text-lg font-bold text-white transition hover:border-red-400 hover:bg-red-500/10 active:scale-[0.98]"
          >
            {getParameterName(parameters, home.id)} wins
          </button>
          <button
            type="button"
            onClick={() => onSubmit(away.id)}
            className="w-full rounded-xl border-2 border-slate-600 bg-slate-800 py-4 text-lg font-bold text-white transition hover:border-red-400 hover:bg-red-500/10 active:scale-[0.98]"
          >
            {getParameterName(parameters, away.id)} wins
          </button>
        </div>
      </motion.div>
    </div>
  )
}
