import { useEffect } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import type { Category, Parameter, RankedParameter } from '../types/tournament'
import { APP_NAME, buildChampionTitle } from '../constants/defaults'
import { getKpiRecommendations } from '../constants/kpiRecommendations'
import { getParameterName } from '../utils/rankings'

interface ResultsScreenProps {
  categories: Category[]
  parameters: Parameter[]
  rankings: RankedParameter[]
  onReset: () => void
}

const PODIUM_LABELS: Record<number, string> = {
  2: 'Runner-up',
  3: 'Third place',
  4: 'Fourth place',
}

const MEDAL_EMOJI: Record<number, string> = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
  4: '🏅',
}

function formatNameList(names: string[]): string {
  if (names.length === 0) return ''
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`
}

const LINKEDIN_URL = 'https://www.linkedin.com/in/ayushkhaitan/'
const CONTACT_EMAIL = 'ayushkhaitan@gmail.com'

export function ResultsScreen({
  categories,
  parameters,
  rankings,
  onReset,
}: ResultsScreenProps) {
  const champion = rankings[0]
  const championName = champion
    ? getParameterName(parameters, champion.parameterId)
    : ''
  const championCat = champion
    ? categories.find((c) => c.id === champion.categoryId)
    : undefined

  const recommendedKpis = getKpiRecommendations(
    championName,
    championCat?.name,
  )

  const championTitle = buildChampionTitle(championName)

  useEffect(() => {
    const duration = 2500
    const end = Date.now() + duration

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#06b6d4', '#10b981', '#f59e0b', '#a855f7'],
      })
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#06b6d4', '#10b981', '#f59e0b', '#a855f7'],
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }

    frame()
  }, [])

  const topInsights = rankings.slice(0, 4)
  const topThree = rankings.slice(0, 3).map((r) => getParameterName(parameters, r.parameterId))
  const bottomThree = rankings
    .slice(-3)
    .map((r) => getParameterName(parameters, r.parameterId))

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-slate-800/80 to-cyan-500/10 p-6 text-center"
      >
        <div className="text-5xl">🏆</div>
        <p className="mt-3 text-xl font-black leading-tight text-amber-300 sm:text-2xl">
          {championTitle}
        </p>
        <div className="mt-4 space-y-1 text-sm text-slate-400">
          {topInsights.slice(1).map((r) => {
            const name = getParameterName(parameters, r.parameterId)
            const cat = categories.find((c) => c.id === r.categoryId)
            return (
              <p key={r.rank}>
                <span className="font-semibold text-slate-300">
                  #{r.rank} {PODIUM_LABELS[r.rank] ?? r.label}:
                </span>{' '}
                {name} ({cat?.name})
              </p>
            )
          })}
        </div>
      </motion.section>

      {championName && (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 via-slate-800/80 to-slate-900/80 p-6"
        >
          <h3 className="text-lg font-black text-white">
            Recommended KPIs for {championName}
          </h3>
          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            These are some high level recommended KPIs for your chosen winning
            variable.
          </p>
          <ul className="mt-4 space-y-2">
            {recommendedKpis.map((kpi) => (
              <li
                key={kpi}
                className="flex gap-2 text-sm text-slate-200 sm:text-base"
              >
                <span className="shrink-0 text-cyan-400" aria-hidden>
                  •
                </span>
                <span>{kpi}</span>
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-slate-800/80 to-cyan-500/5 p-6"
      >
        <h3 className="text-lg font-black text-white">Your takeaway</h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          Well, it looks like you prioritize{' '}
          <span className="font-semibold text-emerald-300">
            {formatNameList(topThree)}
          </span>{' '}
          over{' '}
          <span className="font-semibold text-slate-400">
            {formatNameList(bottomThree)}
          </span>
          . Are your KPIs, processes and WBR mechanisms in sync to optimize for
          your priority metrics?
        </p>
        <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
          <span className="font-bold text-white">Why I built this:</span> I spend
          a lot of my time forcing teams to rank conflicting priorities in real
          S&OP cycles. This was a fun way to turn that into something playable.
          If you want to compare notes on your own bracket, or just talk shop on
          prioritization frameworks, find me here.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            Connect on LinkedIn
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${APP_NAME} — Free Conversation`)}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-4 py-3 text-sm font-bold text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </motion.section>

      <section>
        <h3 className="mb-4 text-lg font-bold text-white">
          Full Priority Rankings
        </h3>
        <ol className="space-y-2">
          {rankings.map((r, i) => {
            const name = getParameterName(parameters, r.parameterId)
            const cat = categories.find((c) => c.id === r.categoryId)
            return (
              <motion.li
                key={r.parameterId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                  r.rank <= 4
                    ? 'border-slate-600 bg-slate-800/60'
                    : 'border-slate-700/50 bg-slate-800/30'
                }`}
              >
                <span className="w-8 text-lg">
                  {MEDAL_EMOJI[r.rank] ?? (
                    <span className="text-sm font-bold text-slate-500">
                      {r.rank}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{name}</p>
                </div>
                <span
                  className="shrink-0 rounded px-2 py-0.5 text-xs font-bold text-slate-900"
                  style={{ backgroundColor: cat?.color }}
                >
                  {cat?.name}
                </span>
              </motion.li>
            )
          })}
        </ol>
      </section>

      <button
        type="button"
        onClick={onReset}
        className="w-full rounded-2xl border-2 border-cyan-500/50 py-4 text-lg font-bold text-cyan-300 transition hover:bg-cyan-500/10 active:scale-[0.98]"
      >
        Run it again
      </button>
    </div>
  )
}
