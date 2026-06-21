import type { KnockoutMatch, Screen, TournamentState } from '../types/tournament'
import { formatGroupLabel, KNOCKOUT_MATCH_COUNT } from '../constants/defaults'

export interface TournamentProgress {
  currentMatch: number
  totalMatches: number
  stageLabel: string
}

function getKnockoutMatchLabel(
  match: KnockoutMatch,
  knockoutMatches: KnockoutMatch[],
): string {
  if (match.stage === 'quarter') {
    const qf = knockoutMatches.filter((m) => m.stage === 'quarter')
    return `Quarterfinal ${qf.indexOf(match) + 1}`
  }
  if (match.stage === 'semi') {
    const sf = knockoutMatches.filter((m) => m.stage === 'semi')
    const idx = sf.indexOf(match) + 1
    return idx === 1 ? 'Semifinal 1' : 'Semifinal 2'
  }
  if (match.stage === 'third') return 'Third Place Playoff'
  if (match.stage === 'final') return 'Final'
  return 'Knockout'
}

export function getTournamentProgress(
  state: Pick<
    TournamentState,
    | 'screen'
    | 'categories'
    | 'groupMatches'
    | 'currentGroupMatchIndex'
    | 'knockoutMatches'
    | 'currentKnockoutMatchIndex'
    | 'pendingCoinFlip'
  >,
): TournamentProgress | null {
  const { screen } = state
  const totalMatches = state.groupMatches.length + KNOCKOUT_MATCH_COUNT

  if (screen === 'group') {
    if (state.pendingCoinFlip) {
      return {
        currentMatch: state.groupMatches.length,
        totalMatches,
        stageLabel: 'Group Stage · Drawing of Lots',
      }
    }

    const match = state.groupMatches[state.currentGroupMatchIndex]
    if (!match) return null

    const cat = state.categories.find((c) => c.id === match.groupId)
    return {
      currentMatch: state.currentGroupMatchIndex + 1,
      totalMatches,
      stageLabel: cat
        ? `Group Stage · ${formatGroupLabel(cat)}`
        : 'Group Stage',
    }
  }

  if (screen === 'knockout') {
    const groupTotal = state.groupMatches.length
    const completedKnockout = state.knockoutMatches.filter((m) => m.result).length
    const match = state.knockoutMatches[state.currentKnockoutMatchIndex]

    if (match?.homeId && match?.awayId) {
      return {
        currentMatch: groupTotal + completedKnockout + 1,
        totalMatches,
        stageLabel: getKnockoutMatchLabel(match, state.knockoutMatches),
      }
    }

    if (completedKnockout > 0) {
      return {
        currentMatch: groupTotal + completedKnockout,
        totalMatches,
        stageLabel: 'Knockout Stage',
      }
    }

    return {
      currentMatch: groupTotal + 1,
      totalMatches,
      stageLabel: 'Knockout Stage',
    }
  }

  return null
}

export function shouldShowTournamentProgress(screen: Screen): boolean {
  return screen === 'group' || screen === 'knockout'
}
