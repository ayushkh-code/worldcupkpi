import { motion } from 'framer-motion'
import type { Category, Parameter, Standing } from '../types/tournament'
import { formatGroupLabel } from '../constants/defaults'
import { getParameterName } from '../utils/rankings'

interface GroupAdvancementBoardProps {
  categories: Category[]
  parameters: Parameter[]
  getSortedStandings: (groupId: string) => Standing[]
}

function GroupCard({
  category,
  standings,
  parameters,
  index,
}: {
  category: Category
  standings: Standing[]
  parameters: Parameter[]
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-800/50"
    >
      <div
        className="border-b border-slate-700/60 px-4 py-2.5"
        style={{ borderLeft: `4px solid ${category.color}` }}
      >
        <p className="text-sm font-bold text-white">{formatGroupLabel(category)}</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700/40 text-left text-xs text-slate-500">
            <th className="px-4 py-2 font-semibold w-10">#</th>
            <th className="px-2 py-2 font-semibold">Team</th>
            <th className="px-4 py-2 text-right font-semibold w-16">Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, i) => {
            const advances = i < 2
            const name = getParameterName(parameters, s.parameterId)
            return (
              <tr
                key={s.parameterId}
                className={`border-b border-slate-700/30 last:border-0 ${
                  advances ? 'bg-emerald-500/5' : ''
                }`}
              >
                <td className="px-4 py-2.5 text-slate-400">{i + 1}</td>
                <td className="px-2 py-2.5">
                  <span
                    className={
                      advances
                        ? 'font-medium text-white'
                        : 'font-medium text-slate-500 line-through decoration-red-500 decoration-2'
                    }
                  >
                    {name}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-cyan-300">
                  {s.points}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </motion.div>
  )
}

export function GroupAdvancementBoard({
  categories,
  parameters,
  getSortedStandings,
}: GroupAdvancementBoardProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((cat, i) => (
        <GroupCard
          key={cat.id}
          category={cat}
          standings={getSortedStandings(cat.id)}
          parameters={parameters}
          index={i}
        />
      ))}
    </div>
  )
}
