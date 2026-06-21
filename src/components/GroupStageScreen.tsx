import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import type {
  Category,
  CoinFlipState,
  GroupMatch,
  Parameter,
} from '../types/tournament'
import { formatGroupLabel } from '../constants/defaults'
import { MatchCard } from './MatchCard'
import { CoinFlipModal } from './CoinFlipModal'

interface GroupStageScreenProps {
  categories: Category[]
  parameters: Parameter[]
  groupMatches: GroupMatch[]
  currentMatchIndex: number
  pendingCoinFlip: CoinFlipState | null
  onSubmitMatch: (result: {
    winnerId?: string
    margin?: import('../types/tournament').Margin
    isDraw?: boolean
  }) => void
  onResolveCoinFlip: (orderedIds: string[]) => void
}

export function GroupStageScreen({
  categories,
  parameters,
  groupMatches,
  currentMatchIndex,
  pendingCoinFlip,
  onSubmitMatch,
  onResolveCoinFlip,
}: GroupStageScreenProps) {
  const matchRef = useRef<HTMLDivElement>(null)
  const match = groupMatches[currentMatchIndex]

  useEffect(() => {
    matchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [currentMatchIndex])

  if (pendingCoinFlip) {
    return (
      <CoinFlipModal
        tiedIds={pendingCoinFlip.tiedIds}
        parameters={parameters}
        onResolve={onResolveCoinFlip}
      />
    )
  }

  if (!match) {
    return null
  }

  const home = parameters.find((p) => p.id === match.homeId)!
  const away = parameters.find((p) => p.id === match.awayId)!
  const homeCategory = categories.find((c) => c.id === home.categoryId)!
  const awayCategory = categories.find((c) => c.id === away.categoryId)!
  const groupCategory = categories.find((c) => c.id === match.groupId)!

  const completedInGroup = groupMatches.filter(
    (m) => m.groupId === match.groupId && m.result,
  ).length
  const totalInGroup = groupMatches.filter(
    (m) => m.groupId === match.groupId,
  ).length

  return (
    <div ref={matchRef} className="mx-auto max-w-lg space-y-6">
      <div className="rounded-xl border border-slate-700/60 bg-slate-800/30 px-4 py-2 text-center text-sm text-slate-400">
        Group {groupCategory.letter} · Match {completedInGroup + 1} of{' '}
        {totalInGroup}
      </div>

      <motion.div
        key={match.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <MatchCard
          home={home}
          away={away}
          homeCategory={homeCategory}
          awayCategory={awayCategory}
          stageLabel={formatGroupLabel(groupCategory)}
          onSubmit={onSubmitMatch}
        />
      </motion.div>
    </div>
  )
}
