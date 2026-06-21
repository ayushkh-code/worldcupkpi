import type {
  Category,
  KnockoutMatch,
  Parameter,
  RankedParameter,
  Standing,
  TournamentState,
} from '../types/tournament'
import { sortStandings, getKnockoutWinner, getKnockoutLoser, compareGroupStage } from './tournament'

export function computeFinalRankings(
  state: Pick<
    TournamentState,
    'categories' | 'parameters' | 'standings' | 'knockoutMatches'
  >,
): RankedParameter[] {
  const { categories, parameters, standings, knockoutMatches } = state
  const rankings: RankedParameter[] = []
  let rank = 1

  const final = knockoutMatches.find((m) => m.stage === 'final')
  const third = knockoutMatches.find((m) => m.stage === 'third')
  const qfMatches = knockoutMatches.filter((m) => m.stage === 'quarter')

  const champion = final ? getKnockoutWinner(final) : undefined
  const runnerUp = final ? getKnockoutLoser(final) : undefined
  const thirdPlace = third ? getKnockoutWinner(third) : undefined
  const fourthPlace = third ? getKnockoutLoser(third) : undefined

  const addRank = (parameterId: string | undefined, label: string) => {
    if (!parameterId) return
    const param = parameters.find((p) => p.id === parameterId)!
    rankings.push({
      rank: rank++,
      parameterId,
      categoryId: param.categoryId,
      label,
    })
  }

  addRank(champion, 'Champion')
  addRank(runnerUp, 'Runner-up')
  addRank(thirdPlace, 'Third place')
  addRank(fourthPlace, 'Fourth place')

  const qfLosers = qfMatches
    .map((m) => getKnockoutLoser(m))
    .filter(Boolean) as string[]

  const getStanding = (parameterId: string): Standing | undefined => {
    const param = parameters.find((p) => p.id === parameterId)
    if (!param) return undefined
    return standings[param.categoryId]?.find((s) => s.parameterId === parameterId)
  }

  qfLosers
    .sort((aId, bId) => {
      const sa = getStanding(aId)!
      const sb = getStanding(bId)!
      return compareGroupStage(sa, sb)
    })
    .forEach((id) => addRank(id, 'Quarterfinal exit'))

  const advancedIds = new Set<string>()
  categories.forEach((cat) => {
    const sorted = sortStandings(standings[cat.id])
    advancedIds.add(sorted[0].parameterId)
    advancedIds.add(sorted[1].parameterId)
  })

  const eliminated = parameters
    .filter((p) => !advancedIds.has(p.id))
    .map((p) => ({
      param: p,
      standing: standings[p.categoryId].find((s) => s.parameterId === p.id)!,
    }))
    .sort((a, b) => compareGroupStage(a.standing, b.standing))
    .map(({ param }) => param.id)

  eliminated.forEach((id) => addRank(id, 'Group stage exit'))

  return rankings
}

export function getCategoryForParameter(
  categories: Category[],
  parameterId: string,
  parameters: Parameter[],
): Category | undefined {
  const param = parameters.find((p) => p.id === parameterId)
  if (!param) return undefined
  return categories.find((c) => c.id === param.categoryId)
}

export function getParameterName(
  parameters: Parameter[],
  id: string,
): string {
  return parameters.find((p) => p.id === id)?.name ?? 'Unknown'
}

export function getMatchProgress(
  current: number,
  total: number,
): number {
  return total === 0 ? 0 : Math.round((current / total) * 100)
}

export function formatScore(result: KnockoutMatch['result']): string {
  if (!result) return '-'
  const base = `${result.homeGoals}-${result.awayGoals}`
  if (result.penaltyWinnerId) return `${base} (pens)`
  return base
}
