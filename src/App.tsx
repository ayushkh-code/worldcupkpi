import { Layout } from './components/Layout'
import { SetupScreen } from './components/SetupScreen'
import { GroupStageScreen } from './components/GroupStageScreen'
import { GroupCompleteScreen } from './components/GroupCompleteScreen'
import { KnockoutScreen } from './components/KnockoutScreen'
import { ResultsScreen } from './components/ResultsScreen'
import { useTournament } from './hooks/useTournament'
import {
  getTournamentProgress,
  shouldShowTournamentProgress,
} from './utils/progress'

const SUBTITLES: Record<string, string> = {
  setup: 'Configure your priorities',
  group: 'Group stage — pick winners',
  'group-complete': 'Group stage results',
  knockout: 'Knockout stage',
  results: 'Final rankings',
}

function App() {
  const {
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
  } = useTournament()

  const progress = shouldShowTournamentProgress(state.screen)
    ? getTournamentProgress(state)
    : null

  return (
    <Layout
      subtitle={SUBTITLES[state.screen]}
      wide={state.screen === 'group-complete'}
      progress={progress}
    >
      {state.screen === 'setup' && (
        <SetupScreen
          categories={state.categories}
          parameters={state.parameters}
          onUpdateCategory={updateCategory}
          onUpdateParameter={updateParameter}
          onStart={startTournament}
        />
      )}

      {state.screen === 'group' && (
        <GroupStageScreen
          categories={state.categories}
          parameters={state.parameters}
          groupMatches={state.groupMatches}
          currentMatchIndex={state.currentGroupMatchIndex}
          pendingCoinFlip={state.pendingCoinFlip}
          onSubmitMatch={submitGroupMatch}
          onResolveCoinFlip={resolveCoinFlip}
        />
      )}

      {state.screen === 'group-complete' && (
        <GroupCompleteScreen
          categories={state.categories}
          parameters={state.parameters}
          getSortedStandings={getSortedStandings}
          onContinue={continueToKnockout}
        />
      )}

      {state.screen === 'knockout' && (
        <KnockoutScreen
          categories={state.categories}
          parameters={state.parameters}
          knockoutMatches={state.knockoutMatches}
          currentMatchIndex={state.currentKnockoutMatchIndex}
          pendingPenalty={state.pendingPenalty}
          pendingKnockoutAlert={state.pendingKnockoutAlert}
          onSubmitMatch={submitKnockoutMatch}
          onSubmitPenalty={submitPenalty}
          onDismissAlert={dismissKnockoutAlert}
        />
      )}

      {state.screen === 'results' && (
        <ResultsScreen
          categories={state.categories}
          parameters={state.parameters}
          rankings={state.finalRankings}
          onReset={reset}
        />
      )}
    </Layout>
  )
}

export default App
