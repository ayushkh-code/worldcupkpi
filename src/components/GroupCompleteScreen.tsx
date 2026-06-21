import type { Category, Parameter, Standing } from '../types/tournament'
import { GroupAdvancementBoard } from './GroupAdvancementBoard'

interface GroupCompleteScreenProps {
  categories: Category[]
  parameters: Parameter[]
  getSortedStandings: (groupId: string) => Standing[]
  onContinue: () => void
}

export function GroupCompleteScreen({
  categories,
  parameters,
  getSortedStandings,
  onContinue,
}: GroupCompleteScreenProps) {
  return (
    <div className="space-y-6">
      <section className="text-center">
        <div className="mb-2 text-4xl">🏁</div>
        <h2 className="text-2xl font-black text-white sm:text-3xl">
          Group Stage Complete
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Top 2 from each group advance to the knockout round
        </p>
      </section>

      <button
        type="button"
        onClick={onContinue}
        className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-4 text-lg font-bold text-slate-900 shadow-lg transition hover:brightness-110 active:scale-[0.98]"
      >
        Start Knockout Stage
      </button>

      <GroupAdvancementBoard
        categories={categories}
        parameters={parameters}
        getSortedStandings={getSortedStandings}
      />
    </div>
  )
}
