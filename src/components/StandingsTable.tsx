import type { Category, Parameter, Standing } from '../types/tournament'
import { formatGroupLabel } from '../constants/defaults'
import { getParameterName } from '../utils/rankings'

interface StandingsTableProps {
  category: Category
  standings: Standing[]
  parameters: Parameter[]
  compact?: boolean
}

export function StandingsTable({
  category,
  standings,
  parameters,
  compact = false,
}: StandingsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-800/40">
      <div
        className="flex items-center gap-2 px-3 py-2"
        style={{ borderLeft: `3px solid ${category.color}` }}
      >
        <span
          className="flex h-6 w-6 items-center justify-center rounded text-xs font-black text-slate-900"
          style={{ backgroundColor: category.color }}
        >
          {category.letter}
        </span>
        <span className="text-sm font-bold text-white">
          {formatGroupLabel(category)}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-t border-slate-700/60 text-slate-500">
              <th className="px-3 py-2 font-semibold">#</th>
              <th className="px-2 py-2 font-semibold">Team</th>
              {!compact && (
                <>
                  <th className="px-1 py-2 text-center font-semibold">P</th>
                  <th className="px-1 py-2 text-center font-semibold">W</th>
                  <th className="px-1 py-2 text-center font-semibold">D</th>
                  <th className="px-1 py-2 text-center font-semibold">L</th>
                </>
              )}
              <th className="px-1 py-2 text-center font-semibold">GF</th>
              <th className="px-1 py-2 text-center font-semibold">GA</th>
              <th className="px-1 py-2 text-center font-semibold">GD</th>
              <th className="px-2 py-2 text-center font-semibold">Pts</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s, i) => {
              const qualifies = i < 2
              return (
                <tr
                  key={s.parameterId}
                  className={`border-t border-slate-700/40 ${
                    qualifies ? 'bg-emerald-500/5' : ''
                  }`}
                >
                  <td className="px-3 py-2 font-medium text-slate-400">
                    {i + 1}
                    {qualifies && (
                      <span className="ml-1 text-emerald-400" title="Qualifies">
                        ●
                      </span>
                    )}
                  </td>
                  <td className="max-w-[120px] truncate px-2 py-2 font-medium text-white sm:max-w-none">
                    {getParameterName(parameters, s.parameterId)}
                  </td>
                  {!compact && (
                    <>
                      <td className="px-1 py-2 text-center text-slate-300">
                        {s.played}
                      </td>
                      <td className="px-1 py-2 text-center text-slate-300">
                        {s.won}
                      </td>
                      <td className="px-1 py-2 text-center text-slate-300">
                        {s.drawn}
                      </td>
                      <td className="px-1 py-2 text-center text-slate-300">
                        {s.lost}
                      </td>
                    </>
                  )}
                  <td className="px-1 py-2 text-center text-slate-300">
                    {s.goalsFor}
                  </td>
                  <td className="px-1 py-2 text-center text-slate-300">
                    {s.goalsAgainst}
                  </td>
                  <td
                    className={`px-1 py-2 text-center font-medium ${
                      s.goalDifference > 0
                        ? 'text-emerald-400'
                        : s.goalDifference < 0
                          ? 'text-red-400'
                          : 'text-slate-300'
                    }`}
                  >
                    {s.goalDifference > 0 ? '+' : ''}
                    {s.goalDifference}
                  </td>
                  <td className="px-2 py-2 text-center font-bold text-cyan-300">
                    {s.points}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
