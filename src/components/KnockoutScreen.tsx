import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type {
  Category,
  KnockoutAlert,
  KnockoutMatch,
  Parameter,
} from '../types/tournament'
import { STAGE_LABELS } from '../constants/defaults'
import { MatchCard } from './MatchCard'
import { PenaltyShootout } from './PenaltyShootout'
import { KnockoutStageAlert } from './KnockoutStageAlert'

interface KnockoutScreenProps {
  categories: Category[]
  parameters: Parameter[]
  knockoutMatches: KnockoutMatch[]
  currentMatchIndex: number
  pendingPenalty: { matchId: string; homeId: string; awayId: string } | null
  pendingKnockoutAlert: KnockoutAlert | null
  onSubmitMatch: (result: {
    winnerId?: string
    margin?: import('../types/tournament').Margin
    isDraw?: boolean
  }) => void
  onSubmitPenalty: (winnerId: string) => void
  onDismissAlert: () => void
}

export function KnockoutScreen({
  categories,
  parameters,
  knockoutMatches,
  currentMatchIndex,
  pendingPenalty,
  pendingKnockoutAlert,
  onSubmitMatch,
  onSubmitPenalty,
  onDismissAlert,
}: KnockoutScreenProps) {
  const matchRef = useRef<HTMLDivElement>(null)
  const match = knockoutMatches[currentMatchIndex]

  useEffect(() => {
    matchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [currentMatchIndex, pendingPenalty])

  if (pendingKnockoutAlert) {
    return (
      <KnockoutStageAlert stage={pendingKnockoutAlert} onDismiss={onDismissAlert} />
    )
  }

  if (pendingPenalty) {
    const home = parameters.find((p) => p.id === pendingPenalty.homeId)!
    const away = parameters.find((p) => p.id === pendingPenalty.awayId)!
    return (
      <PenaltyShootout
        home={home}
        away={away}
        parameters={parameters}
        onSubmit={onSubmitPenalty}
      />
    )
  }

  const home = match?.homeId ? parameters.find((p) => p.id === match.homeId)! : null
  const away = match?.awayId ? parameters.find((p) => p.id === match.awayId)! : null
  const homeCategory = home
    ? categories.find((c) => c.id === home.categoryId)!
    : null
  const awayCategory = away
    ? categories.find((c) => c.id === away.categoryId)!
    : null

  return (
    <div ref={matchRef} className="mx-auto max-w-lg space-y-6">
      {match?.homeId && match?.awayId && home && away && homeCategory && awayCategory ? (
        <motion.div
          key={match.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <MatchCard
            home={home}
            away={away}
            homeCategory={homeCategory}
            awayCategory={awayCategory}
            stageLabel={STAGE_LABELS[match.stage]}
            allowDraw={true}
            onSubmit={onSubmitMatch}
          />
        </motion.div>
      ) : (
        <div className="rounded-xl border border-slate-700/60 bg-slate-800/30 px-4 py-8 text-center text-slate-400">
          Waiting for previous round results…
        </div>
      )}
    </div>
  )
}
