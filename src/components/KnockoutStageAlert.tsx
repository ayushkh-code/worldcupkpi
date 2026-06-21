import { motion } from 'framer-motion'
import type { KnockoutAlert } from '../types/tournament'

const ALERT_CONTENT: Record<
  KnockoutAlert,
  { emoji: string; title: string; subtitle: string; accent: string }
> = {
  quarter: {
    emoji: '⚔️',
    title: 'Quarterfinals Begin!',
    subtitle:
      '6 parameters remain. The top two group seeds have a bye — two quarterfinal matches decide who joins them in the semis.',
    accent: 'border-cyan-500/50 bg-cyan-500/10',
  },
  semi: {
    emoji: '🔥',
    title: 'Semifinals Begin!',
    subtitle: 'The final four. Two matches stand between contenders and the championship.',
    accent: 'border-amber-500/50 bg-amber-500/10',
  },
  final: {
    emoji: '🏆',
    title: "It's Time for the FINAL!",
    subtitle: 'Two priorities. One champion. Who matters most to your business?',
    accent: 'border-emerald-500/50 bg-emerald-500/10',
  },
}

interface KnockoutStageAlertProps {
  stage: KnockoutAlert
  onDismiss: () => void
}

export function KnockoutStageAlert({ stage, onDismiss }: KnockoutStageAlertProps) {
  const content = ALERT_CONTENT[stage]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className={`w-full max-w-md rounded-2xl border-2 p-8 text-center shadow-2xl ${content.accent}`}
      >
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="mb-4 text-6xl"
        >
          {content.emoji}
        </motion.div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
          {content.title}
        </h2>
        <p className="mt-3 text-sm text-slate-300 sm:text-base">{content.subtitle}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="mt-8 w-full rounded-xl bg-white py-3.5 text-lg font-bold text-slate-900 transition hover:bg-slate-100 active:scale-[0.98]"
        >
          Let's Go
        </button>
      </motion.div>
    </div>
  )
}
