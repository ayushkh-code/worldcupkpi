import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { Parameter } from '../types/tournament'
import { getParameterName } from '../utils/rankings'

interface CoinFlipModalProps {
  tiedIds: string[]
  parameters: Parameter[]
  onResolve: (orderedIds: string[]) => void
}

export function CoinFlipModal({
  tiedIds,
  parameters,
  onResolve,
}: CoinFlipModalProps) {
  const [flipping, setFlipping] = useState(true)
  const [result, setResult] = useState<string[] | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      const shuffled = [...tiedIds].sort(() => Math.random() - 0.5)
      setResult(shuffled)
      setFlipping(false)
    }, 2200)
    return () => clearTimeout(timer)
  }, [tiedIds])

  const names = tiedIds.map((id) => getParameterName(parameters, id))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm rounded-2xl border border-amber-500/40 bg-slate-900 p-6 text-center shadow-2xl"
      >
        <div className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-400">
          Drawing of Lots
        </div>
        <h3 className="text-lg font-black text-white">
          FIFA Tiebreaker Activated
        </h3>
        <p className="mt-2 text-sm text-slate-400">
          {names.join(', ')} are tied on points, goal difference, and goals
          for. Time for a coin flip!
        </p>

        <div className="my-8 flex justify-center">
          <motion.div
            animate={
              flipping
                ? { rotateY: [0, 180, 360, 540, 720], scale: [1, 1.1, 1] }
                : { rotateY: 0 }
            }
            transition={{ duration: 2, ease: 'easeInOut' }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-3xl shadow-lg shadow-amber-500/30"
          >
            {flipping ? '🪙' : '✓'}
          </motion.div>
        </div>

        {!flipping && result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-4 text-sm text-slate-400">
              <span className="font-bold text-amber-300">
                {getParameterName(parameters, result[0])}
              </span>{' '}
              advances on the coin flip
            </p>
            <button
              type="button"
              onClick={() => onResolve(result)}
              className="w-full rounded-xl bg-amber-500 py-3 font-bold text-slate-900 transition hover:bg-amber-400"
            >
              Continue
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
