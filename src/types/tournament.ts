export type GroupLetter = 'A' | 'B' | 'C' | 'D'

export type Screen =
  | 'setup'
  | 'group'
  | 'group-complete'
  | 'knockout'
  | 'results'

export type KnockoutStage = 'quarter' | 'semi' | 'third' | 'final'

export type Margin = 'narrow' | 'comfortable' | 'dominant'

export interface Category {
  id: string
  name: string
  letter: GroupLetter
  color: string
  /** Assigned when the tournament starts — King, Maestro, etc. */
  archetype?: string
}

export interface Parameter {
  id: string
  name: string
  categoryId: string
}

export interface MatchResult {
  homeGoals: number
  awayGoals: number
  penaltyWinnerId?: string
}

export interface GroupMatch {
  id: string
  groupId: string
  homeId: string
  awayId: string
  result?: MatchResult
}

export interface KnockoutMatch {
  id: string
  stage: KnockoutStage
  homeId?: string
  awayId?: string
  result?: MatchResult
  bracketIndex: number
}

export interface Standing {
  parameterId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
  /** Lower = better rank when coin flip resolved */
  coinFlipRank?: number
}

export interface CoinFlipState {
  groupId: string
  tiedIds: string[]
  resolved: boolean
  winnerId?: string
}

export type KnockoutAlert = 'quarter' | 'semi' | 'final'

export interface TournamentState {
  screen: Screen
  categories: Category[]
  parameters: Parameter[]
  groupMatches: GroupMatch[]
  currentGroupMatchIndex: number
  standings: Record<string, Standing[]>
  coinFlips: CoinFlipState[]
  pendingCoinFlip: CoinFlipState | null
  knockoutMatches: KnockoutMatch[]
  currentKnockoutMatchIndex: number
  pendingPenalty: { matchId: string; homeId: string; awayId: string } | null
  pendingKnockoutAlert: KnockoutAlert | null
  finalRankings: RankedParameter[]
}

export interface RankedParameter {
  rank: number
  parameterId: string
  categoryId: string
  label: string
}
