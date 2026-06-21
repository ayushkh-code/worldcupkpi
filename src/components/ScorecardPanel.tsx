import type { Category, Parameter, Standing } from '../types/tournament'
import { StandingsTable } from './StandingsTable'

interface ScorecardPanelProps {
  categories: Category[]
  parameters: Parameter[]
  getSortedStandings: (groupId: string) => Standing[]
  activeGroupId?: string
}

export function ScorecardPanel({
  categories,
  parameters,
  getSortedStandings,
  activeGroupId,
}: ScorecardPanelProps) {
  return (
    <aside className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Live Scorecard
        </h3>
        <span className="text-xs text-slate-500">Ranked by Pts ↓</span>
      </div>
      {categories.map((cat) => (
        <div
          key={cat.id}
          className={
            activeGroupId === cat.id
              ? 'rounded-xl ring-2 ring-cyan-500/50 ring-offset-2 ring-offset-slate-900'
              : ''
          }
        >
          <StandingsTable
            category={cat}
            standings={getSortedStandings(cat.id)}
            parameters={parameters}
            compact
          />
        </div>
      ))}
    </aside>
  )
}
