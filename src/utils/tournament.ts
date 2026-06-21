import type {
  Category,
  CoinFlipState,
  GroupMatch,
  KnockoutAlert,
  KnockoutMatch,
  Margin,
  MatchResult,
  Parameter,
  Standing,
} from '../types/tournament'

export function roundRobinPairs(teamCount: number): [number, number][] {
  if (teamCount === 3) {
    return [
      [0, 1],
      [0, 2],
      [1, 2],
    ]
  }
  if (teamCount === 4) {
    return [
      [0, 1],
      [2, 3],
      [0, 2],
      [1, 3],
      [0, 3],
      [1, 2],
    ]
  }
  const pairs: [number, number][] = []
  for (let i = 0; i < teamCount; i++) {
    for (let j = i + 1; j < teamCount; j++) {
      pairs.push([i, j])
    }
  }
  return pairs
}

export function generateRoundRobinMatches(
  category: Category,
  parameters: Parameter[],
): GroupMatch[] {
  const groupParams = parameters.filter((p) => p.categoryId === category.id)
  const pairs = roundRobinPairs(groupParams.length)

  return pairs.map(([homeIdx, awayIdx], i) => ({
    id: `gm-${category.letter}-${i}`,
    groupId: category.id,
    homeId: groupParams[homeIdx].id,
    awayId: groupParams[awayIdx].id,
  }))
}

export function createInitialStandings(parameters: Parameter[]): Standing[] {
  return parameters.map((p) => ({
    parameterId: p.id,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  }))
}

export function applyMatchResult(
  standings: Standing[],
  homeId: string,
  awayId: string,
  result: MatchResult,
): Standing[] {
  const updated = standings.map((s) => ({ ...s }))
  const home = updated.find((s) => s.parameterId === homeId)!
  const away = updated.find((s) => s.parameterId === awayId)!

  home.played += 1
  away.played += 1
  home.goalsFor += result.homeGoals
  home.goalsAgainst += result.awayGoals
  away.goalsFor += result.awayGoals
  away.goalsAgainst += result.homeGoals

  if (result.homeGoals > result.awayGoals) {
    home.won += 1
    home.points += 3
    away.lost += 1
  } else if (result.homeGoals < result.awayGoals) {
    away.won += 1
    away.points += 3
    home.lost += 1
  } else {
    home.drawn += 1
    away.drawn += 1
    home.points += 1
    away.points += 1
  }

  home.goalDifference = home.goalsFor - home.goalsAgainst
  away.goalDifference = away.goalsFor - away.goalsAgainst

  return updated
}

function standingSortKey(s: Standing): [number, number, number, number] {
  const coinFlip = s.coinFlipRank ?? 0
  return [s.points, s.goalDifference, s.goalsFor, -coinFlip]
}

export function sortStandings(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => {
    const ka = standingSortKey(a)
    const kb = standingSortKey(b)
    for (let i = 0; i < ka.length; i++) {
      if (ka[i] !== kb[i]) return kb[i] - ka[i]
    }
    return 0
  })
}

export function findTiedGroups(standings: Standing[]): string[][] {
  const sorted = sortStandings(standings)
  const groups: string[][] = []
  let i = 0

  while (i < sorted.length) {
    let j = i + 1
    while (
      j < sorted.length &&
      standingSortKey(sorted[i]).every((v, idx) => v === standingSortKey(sorted[j])[idx])
    ) {
      j++
    }
    if (j - i > 1) {
      groups.push(sorted.slice(i, j).map((s) => s.parameterId))
    }
    i = j
  }

  return groups
}

export function applyCoinFlipToStandings(
  standings: Standing[],
  _tiedIds: string[],
  orderedIds: string[],
): Standing[] {
  return standings.map((s) => {
    const idx = orderedIds.indexOf(s.parameterId)
    if (idx === -1) return s
    return { ...s, coinFlipRank: idx + 1 }
  })
}

export function buildResultFromPick(
  winnerId: string,
  _loserId: string,
  homeId: string,
  _awayId: string,
  _margin: Margin,
  scores: { winner: number; loser: number },
): MatchResult {
  const winnerIsHome = winnerId === homeId
  return winnerIsHome
    ? { homeGoals: scores.winner, awayGoals: scores.loser }
    : { homeGoals: scores.loser, awayGoals: scores.winner }
}

export function buildDrawResult(): MatchResult {
  return { homeGoals: 1, awayGoals: 1 }
}

export function buildKnockoutPenaltyResult(
  _homeId: string,
  _awayId: string,
  penaltyWinnerId: string,
): MatchResult {
  return {
    homeGoals: 1,
    awayGoals: 1,
    penaltyWinnerId,
  }
}

export function getKnockoutWinner(match: KnockoutMatch): string | undefined {
  if (!match.result) return undefined
  const { homeGoals, awayGoals, penaltyWinnerId } = match.result
  if (homeGoals > awayGoals) return match.homeId
  if (awayGoals > homeGoals) return match.awayId
  return penaltyWinnerId
}

export function getKnockoutLoser(match: KnockoutMatch): string | undefined {
  const winner = getKnockoutWinner(match)
  if (!winner || !match.homeId || !match.awayId) return undefined
  return winner === match.homeId ? match.awayId : match.homeId
}

export function getSeededAdvancers(
  categories: Category[],
  standings: Record<string, Standing[]>,
): string[] {
  const advancers: { id: string; standing: Standing }[] = []

  for (const cat of categories) {
    const sorted = sortStandings(standings[cat.id])
    advancers.push(
      { id: sorted[0].parameterId, standing: sorted[0] },
      { id: sorted[1].parameterId, standing: sorted[1] },
    )
  }

  advancers.sort((a, b) => compareGroupStage(a.standing, b.standing))
  return advancers.map((a) => a.id)
}

export function createKnockoutBracket(
  categories: Category[],
  standings: Record<string, Standing[]>,
): KnockoutMatch[] {
  const [s1, s2, s3, s4, s5, s6] = getSeededAdvancers(categories, standings)

  return [
    {
      id: 'ko-qf-0',
      stage: 'quarter',
      homeId: s3,
      awayId: s6,
      bracketIndex: 0,
    },
    {
      id: 'ko-qf-1',
      stage: 'quarter',
      homeId: s4,
      awayId: s5,
      bracketIndex: 1,
    },
    { id: 'ko-sf-0', stage: 'semi', homeId: s1, bracketIndex: 0 },
    { id: 'ko-sf-1', stage: 'semi', homeId: s2, bracketIndex: 1 },
    { id: 'ko-third', stage: 'third', bracketIndex: 2 },
    { id: 'ko-final', stage: 'final', bracketIndex: 3 },
  ]
}

export function advanceKnockoutBracket(
  matches: KnockoutMatch[],
): KnockoutMatch[] {
  const updated = matches.map((m) => ({ ...m }))
  const qf = updated.filter((m) => m.stage === 'quarter')
  const sf = updated.filter((m) => m.stage === 'semi')
  const third = updated.find((m) => m.stage === 'third')!
  const final = updated.find((m) => m.stage === 'final')!

  if (qf.every((m) => m.result)) {
    sf[0].awayId = getKnockoutWinner(qf[0])
    sf[1].awayId = getKnockoutWinner(qf[1])
  }

  if (sf.every((m) => m.result && m.homeId && m.awayId)) {
    final.homeId = getKnockoutWinner(sf[0])
    final.awayId = getKnockoutWinner(sf[1])
    third.homeId = getKnockoutLoser(sf[0])
    third.awayId = getKnockoutLoser(sf[1])
  }

  return updated
}

function getOrderedKnockoutMatches(matches: KnockoutMatch[]): KnockoutMatch[] {
  const stages: KnockoutMatch['stage'][] = ['quarter', 'semi', 'third', 'final']
  return stages.flatMap((stage) => matches.filter((m) => m.stage === stage))
}

export function getNextKnockoutMatchIndex(matches: KnockoutMatch[]): number {
  for (const match of getOrderedKnockoutMatches(matches)) {
    if (match.homeId && match.awayId && !match.result) {
      return matches.indexOf(match)
    }
  }
  return -1
}

export function getKnockoutStageAlert(
  matches: KnockoutMatch[],
  nextIndex: number,
): KnockoutAlert | null {
  if (nextIndex < 0) return null

  const next = matches[nextIndex]
  const quarters = matches.filter((m) => m.stage === 'quarter')
  const semis = matches.filter((m) => m.stage === 'semi')
  const qfComplete = quarters.every((m) => m.result)
  const sfStarted = semis.some((m) => m.result)

  if (next.stage === 'semi' && qfComplete && !sfStarted) {
    return 'semi'
  }

  if (next.stage === 'final') {
    return 'final'
  }

  return null
}

export function allGroupMatchesComplete(matches: GroupMatch[]): boolean {
  return matches.every((m) => m.result)
}

export function needsCoinFlip(
  standings: Standing[],
  coinFlips: CoinFlipState[],
  groupId: string,
): boolean {
  const tied = findTiedGroups(standings)
  if (tied.length === 0) return false
  const resolved = coinFlips.filter((c) => c.groupId === groupId && c.resolved)
  return resolved.length < tied.length
}

export function getPendingCoinFlip(
  groupId: string,
  standings: Standing[],
  coinFlips: CoinFlipState[],
): CoinFlipState | null {
  const tiedGroups = findTiedGroups(standings)
  for (const tiedIds of tiedGroups) {
    const existing = coinFlips.find(
      (c) =>
        c.groupId === groupId &&
        c.tiedIds.length === tiedIds.length &&
        c.tiedIds.every((id) => tiedIds.includes(id)),
    )
    if (!existing) {
      return { groupId, tiedIds, resolved: false }
    }
  }
  return null
}

export function compareGroupStage(
  a: Standing,
  b: Standing,
): number {
  const ka = standingSortKey(a)
  const kb = standingSortKey(b)
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return kb[i] - ka[i]
  }
  return 0
}
