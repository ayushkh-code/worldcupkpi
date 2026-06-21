import { useReducer, useCallback } from 'react'
import type {
  Category,
  CoinFlipState,
  KnockoutMatch,
  Margin,
  Parameter,
  TournamentState,
} from '../types/tournament'
import { createDefaultSetup, MARGIN_SCORES, assignCategoryArchetypes } from '../constants/defaults'
import {
  generateRoundRobinMatches,
  createInitialStandings,
  applyMatchResult,
  applyCoinFlipToStandings,
  buildResultFromPick,
  buildDrawResult,
  buildKnockoutPenaltyResult,
  createKnockoutBracket,
  advanceKnockoutBracket,
  getNextKnockoutMatchIndex,
  getKnockoutStageAlert,
  allGroupMatchesComplete,
  getPendingCoinFlip,
  sortStandings,
} from '../utils/tournament'
import { computeFinalRankings } from '../utils/rankings'

type Action =
  | { type: 'UPDATE_CATEGORY'; categoryId: string; name: string }
  | { type: 'UPDATE_PARAMETER'; parameterId: string; name: string }
  | { type: 'START_TOURNAMENT' }
  | {
      type: 'SUBMIT_GROUP_MATCH'
      winnerId?: string
      margin?: Margin
      isDraw?: boolean
    }
  | { type: 'RESOLVE_COIN_FLIP'; orderedIds: string[] }
  | {
      type: 'SUBMIT_KNOCKOUT_MATCH'
      winnerId?: string
      margin?: Margin
      isDraw?: boolean
    }
  | { type: 'SUBMIT_PENALTY'; winnerId: string }
  | { type: 'CONTINUE_TO_KNOCKOUT' }
  | { type: 'DISMISS_KNOCKOUT_ALERT' }
  | { type: 'RESET' }

function createInitialState(): TournamentState {
  const { categories, parameters } = createDefaultSetup()
  return {
    screen: 'setup',
    categories,
    parameters,
    groupMatches: [],
    currentGroupMatchIndex: 0,
    standings: {},
    coinFlips: [],
    pendingCoinFlip: null,
    knockoutMatches: [],
    currentKnockoutMatchIndex: 0,
    pendingPenalty: null,
    pendingKnockoutAlert: null,
    finalRankings: [],
  }
}

function initStandings(
  categories: Category[],
  parameters: Parameter[],
): Record<string, ReturnType<typeof createInitialStandings>> {
  const standings: Record<string, ReturnType<typeof createInitialStandings>> = {}
  categories.forEach((cat) => {
    const groupParams = parameters.filter((p) => p.categoryId === cat.id)
    standings[cat.id] = createInitialStandings(groupParams)
  })
  return standings
}

function checkGroupCompleteAndCoinFlips(
  state: TournamentState,
): Partial<TournamentState> {
  const allComplete = allGroupMatchesComplete(state.groupMatches)
  if (!allComplete) {
    return { pendingCoinFlip: null }
  }

  for (const cat of state.categories) {
    const pending = getPendingCoinFlip(
      cat.id,
      state.standings[cat.id],
      state.coinFlips,
    )
    if (pending) {
      return { pendingCoinFlip: pending, screen: 'group' as const }
    }
  }

  return {
    pendingCoinFlip: null,
    screen: 'group-complete' as const,
  }
}

function afterKnockoutAdvance(
  state: TournamentState,
  knockoutMatches: KnockoutMatch[],
  nextIndex: number,
  extra: Partial<TournamentState> = {},
): TournamentState {
  if (nextIndex === -1) {
    const finalRankings = computeFinalRankings({ ...state, knockoutMatches })
    return {
      ...state,
      ...extra,
      knockoutMatches,
      currentKnockoutMatchIndex: -1,
      pendingKnockoutAlert: null,
      screen: 'results',
      finalRankings,
    }
  }

  return {
    ...state,
    ...extra,
    knockoutMatches,
    currentKnockoutMatchIndex: nextIndex,
    pendingKnockoutAlert: getKnockoutStageAlert(knockoutMatches, nextIndex),
  }
}

function tournamentReducer(
  state: TournamentState,
  action: Action,
): TournamentState {
  switch (action.type) {
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.categoryId ? { ...c, name: action.name } : c,
        ),
      }

    case 'UPDATE_PARAMETER':
      return {
        ...state,
        parameters: state.parameters.map((p) =>
          p.id === action.parameterId ? { ...p, name: action.name } : p,
        ),
      }

    case 'START_TOURNAMENT': {
      const categories = assignCategoryArchetypes(state.categories)
      const groupMatches = categories.flatMap((cat) =>
        generateRoundRobinMatches(cat, state.parameters),
      )
      return {
        ...state,
        categories,
        screen: 'group',
        groupMatches,
        currentGroupMatchIndex: 0,
        standings: initStandings(state.categories, state.parameters),
        coinFlips: [],
        pendingCoinFlip: null,
        knockoutMatches: [],
        finalRankings: [],
      }
    }

    case 'SUBMIT_GROUP_MATCH': {
      const match = state.groupMatches[state.currentGroupMatchIndex]
      if (!match) return state

      let result
      if (action.isDraw) {
        result = buildDrawResult()
      } else if (action.winnerId && action.margin) {
        const loserId =
          action.winnerId === match.homeId ? match.awayId : match.homeId
        result = buildResultFromPick(
          action.winnerId,
          loserId,
          match.homeId,
          match.awayId,
          action.margin,
          MARGIN_SCORES[action.margin],
        )
      } else {
        return state
      }

      const groupMatches = state.groupMatches.map((m, i) =>
        i === state.currentGroupMatchIndex ? { ...m, result } : m,
      )

      const updatedStandings = applyMatchResult(
        state.standings[match.groupId],
        match.homeId,
        match.awayId,
        result,
      )

      const standings = {
        ...state.standings,
        [match.groupId]: updatedStandings,
      }

      const nextIndex = state.currentGroupMatchIndex + 1
      const baseState = {
        ...state,
        groupMatches,
        standings,
        currentGroupMatchIndex: nextIndex,
      }

      if (nextIndex >= groupMatches.length) {
        return { ...baseState, ...checkGroupCompleteAndCoinFlips(baseState) }
      }

      return baseState
    }

    case 'RESOLVE_COIN_FLIP': {
      if (!state.pendingCoinFlip) return state

      const { groupId, tiedIds } = state.pendingCoinFlip
      const updatedStandings = applyCoinFlipToStandings(
        state.standings[groupId],
        tiedIds,
        action.orderedIds,
      )

      const coinFlip: CoinFlipState = {
        groupId,
        tiedIds,
        resolved: true,
        winnerId: action.orderedIds[0],
      }

      const coinFlips = [...state.coinFlips, coinFlip]
      const standings = { ...state.standings, [groupId]: updatedStandings }

      const baseState = {
        ...state,
        standings,
        coinFlips,
      }

      return { ...baseState, ...checkGroupCompleteAndCoinFlips(baseState) }
    }

    case 'CONTINUE_TO_KNOCKOUT': {
      const knockoutMatches = createKnockoutBracket(
        state.categories,
        state.standings,
      )
      return {
        ...state,
        screen: 'knockout',
        knockoutMatches,
        currentKnockoutMatchIndex: getNextKnockoutMatchIndex(knockoutMatches),
        pendingKnockoutAlert: 'quarter',
      }
    }

    case 'SUBMIT_KNOCKOUT_MATCH': {
      const match = state.knockoutMatches[state.currentKnockoutMatchIndex]
      if (!match?.homeId || !match?.awayId) return state

      if (action.isDraw) {
        return {
          ...state,
          pendingPenalty: {
            matchId: match.id,
            homeId: match.homeId,
            awayId: match.awayId,
          },
        }
      }

      if (!action.winnerId || !action.margin) return state

      const loserId =
        action.winnerId === match.homeId ? match.awayId : match.homeId
      const result = buildResultFromPick(
        action.winnerId,
        loserId,
        match.homeId,
        match.awayId,
        action.margin,
        MARGIN_SCORES[action.margin],
      )

      let knockoutMatches = state.knockoutMatches.map((m) =>
        m.id === match.id ? { ...m, result } : m,
      )
      knockoutMatches = advanceKnockoutBracket(knockoutMatches)

      const nextIndex = getNextKnockoutMatchIndex(knockoutMatches)
      return afterKnockoutAdvance(state, knockoutMatches, nextIndex)
    }

    case 'SUBMIT_PENALTY': {
      if (!state.pendingPenalty) return state

      const { matchId, homeId, awayId } = state.pendingPenalty
      const result = buildKnockoutPenaltyResult(
        homeId,
        awayId,
        action.winnerId,
      )

      let knockoutMatches = state.knockoutMatches.map((m) =>
        m.id === matchId ? { ...m, result } : m,
      )
      knockoutMatches = advanceKnockoutBracket(knockoutMatches)

      const nextIndex = getNextKnockoutMatchIndex(knockoutMatches)
      return afterKnockoutAdvance(state, knockoutMatches, nextIndex, {
        pendingPenalty: null,
      })
    }

    case 'DISMISS_KNOCKOUT_ALERT':
      return { ...state, pendingKnockoutAlert: null }

    case 'RESET':
      return createInitialState()

    default:
      return state
  }
}

export function useTournament() {
  const [state, dispatch] = useReducer(tournamentReducer, undefined, createInitialState)

  const updateCategory = useCallback((categoryId: string, name: string) => {
    dispatch({ type: 'UPDATE_CATEGORY', categoryId, name })
  }, [])

  const updateParameter = useCallback((parameterId: string, name: string) => {
    dispatch({ type: 'UPDATE_PARAMETER', parameterId, name })
  }, [])

  const startTournament = useCallback(() => {
    dispatch({ type: 'START_TOURNAMENT' })
  }, [])

  const submitGroupMatch = useCallback(
    (opts: { winnerId?: string; margin?: Margin; isDraw?: boolean }) => {
      dispatch({ type: 'SUBMIT_GROUP_MATCH', ...opts })
    },
    [],
  )

  const resolveCoinFlip = useCallback((orderedIds: string[]) => {
    dispatch({ type: 'RESOLVE_COIN_FLIP', orderedIds })
  }, [])

  const continueToKnockout = useCallback(() => {
    dispatch({ type: 'CONTINUE_TO_KNOCKOUT' })
  }, [])

  const submitKnockoutMatch = useCallback(
    (opts: { winnerId?: string; margin?: Margin; isDraw?: boolean }) => {
      dispatch({ type: 'SUBMIT_KNOCKOUT_MATCH', ...opts })
    },
    [],
  )

  const submitPenalty = useCallback((winnerId: string) => {
    dispatch({ type: 'SUBMIT_PENALTY', winnerId })
  }, [])

  const dismissKnockoutAlert = useCallback(() => {
    dispatch({ type: 'DISMISS_KNOCKOUT_ALERT' })
  }, [])

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
  }, [])

  const getSortedStandings = useCallback(
    (groupId: string) => sortStandings(state.standings[groupId] ?? []),
    [state.standings],
  )

  return {
    state,
    updateCategory,
    updateParameter,
    startTournament,
    submitGroupMatch,
    resolveCoinFlip,
    continueToKnockout,
    submitKnockoutMatch,
    submitPenalty,
    dismissKnockoutAlert,
    reset,
    getSortedStandings,
  }
}
