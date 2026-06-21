import type { Category, KnockoutMatch, Parameter } from '../types/tournament'
import { getKnockoutWinner } from '../utils/tournament'
import { getParameterName, formatScore } from '../utils/rankings'

interface KnockoutBracketTreeProps {
  matches: KnockoutMatch[]
  parameters: Parameter[]
  categories: Category[]
  currentMatchId?: string
}

interface MatchBoxProps {
  match: KnockoutMatch
  parameters: Parameter[]
  categories: Category[]
  label: string
  compact?: boolean
  isActive?: boolean
}

function getCategory(
  categories: Category[],
  parameters: Parameter[],
  parameterId?: string,
): Category | undefined {
  if (!parameterId) return undefined
  const param = parameters.find((p) => p.id === parameterId)
  return categories.find((c) => c.id === param?.categoryId)
}

function TeamRow({
  parameterId,
  parameters,
  categories,
  isWinner,
  hasResult,
}: {
  parameterId?: string
  parameters: Parameter[]
  categories: Category[]
  isWinner: boolean
  hasResult: boolean
}) {
  const cat = getCategory(categories, parameters, parameterId)

  if (!parameterId) {
    return (
      <div className="flex items-center border-l-2 border-slate-700 px-2 py-1.5">
        <span className="truncate text-xs italic text-slate-600">TBD</span>
      </div>
    )
  }

  const name = getParameterName(parameters, parameterId)

  return (
    <div
      className={`flex items-center gap-1 border-l-[3px] px-2 py-1.5 transition ${
        hasResult && !isWinner ? 'opacity-45' : ''
      }`}
      style={{ borderLeftColor: cat?.color ?? '#475569' }}
    >
      <span
        className={`min-w-0 truncate text-xs ${
          isWinner
            ? 'font-bold text-cyan-300'
            : hasResult
              ? 'text-slate-500'
              : 'font-medium text-slate-200'
        }`}
      >
        {name}
      </span>
      {cat && (
        <span
          className="shrink-0 rounded px-1 py-0.5 text-[9px] font-bold text-slate-900"
          style={{ backgroundColor: cat.color }}
        >
          {cat.letter}
        </span>
      )}
    </div>
  )
}

function MatchBox({
  match,
  parameters,
  categories,
  label,
  compact = false,
  isActive = false,
}: MatchBoxProps) {
  const winner = match.result ? getKnockoutWinner(match) : undefined
  const hasResult = Boolean(match.result)

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-slate-800/70 shadow-lg ${
        compact ? 'w-[148px]' : 'w-[168px]'
      } ${
        isActive
          ? 'border-cyan-400 ring-2 ring-cyan-400/40'
          : 'border-slate-600/80'
      }`}
    >
      <div className="border-b border-slate-700/60 bg-slate-900/50 px-2 py-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>
      </div>
      <div className="divide-y divide-slate-700/50">
        <TeamRow
          parameterId={match.homeId}
          parameters={parameters}
          categories={categories}
          isWinner={winner === match.homeId}
          hasResult={hasResult}
        />
        <TeamRow
          parameterId={match.awayId}
          parameters={parameters}
          categories={categories}
          isWinner={winner === match.awayId}
          hasResult={hasResult}
        />
      </div>
      {match.result && (
        <div className="border-t border-slate-700/60 bg-slate-900/30 px-2 py-1 text-center font-mono text-[10px] font-bold text-emerald-400">
          {formatScore(match.result)}
        </div>
      )}
    </div>
  )
}

function PairConnector({ side }: { side: 'left' | 'right' }) {
  const w = 44
  const h = 220
  const topY = 44
  const botY = 176
  const midY = 110
  const path =
    side === 'left'
      ? `M 0 ${topY} H 22 V ${midY} H ${w} M 0 ${botY} H 22 V ${midY}`
      : `M ${w} ${topY} H 22 V ${midY} H 0 M ${w} ${botY} H 22 V ${midY}`

  return (
    <svg width={w} height={h} className="shrink-0 text-slate-600" aria-hidden>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LineConnector({ reverse = false }: { reverse?: boolean }) {
  const w = 36
  return (
    <svg
      width={w}
      height={24}
      className="shrink-0 self-center text-slate-600"
      aria-hidden
    >
      <line
        x1={reverse ? w : 0}
        y1={12}
        x2={reverse ? 0 : w}
        y2={12}
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}

export function KnockoutBracketTree({
  matches,
  parameters,
  categories,
  currentMatchId,
}: KnockoutBracketTreeProps) {
  const qf = matches.filter((m) => m.stage === 'quarter')
  const sf = matches.filter((m) => m.stage === 'semi')
  const third = matches.find((m) => m.stage === 'third')
  const final = matches.find((m) => m.stage === 'final')

  const renderBox = (
    match: KnockoutMatch | undefined,
    label: string,
    compact = false,
  ) =>
    match ? (
      <MatchBox
        match={match}
        parameters={parameters}
        categories={categories}
        label={label}
        compact={compact}
        isActive={match.id === currentMatchId}
      />
    ) : null

  return (
    <div className="w-full">
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto min-w-[920px] px-2 py-2">
          <div className="flex items-stretch justify-center">
            {/* Left wing: QF1 + QF2 → SF1 */}
            <div className="flex items-center">
              <div className="flex flex-col justify-between gap-6 py-4">
                {renderBox(qf[0], 'QF1')}
                {renderBox(qf[1], 'QF2')}
              </div>
              <PairConnector side="left" />
              <div className="flex items-center py-4">
                {renderBox(sf[0], 'SF1')}
              </div>
              <LineConnector />
            </div>

            {/* Center: Final + trophy */}
            <div className="flex flex-col items-center justify-center px-1">
              <div className="mb-1 text-3xl" aria-hidden>
                🏆
              </div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-amber-400">
                Final
              </div>
              {final && (
                <MatchBox
                  match={final}
                  parameters={parameters}
                  categories={categories}
                  label="Championship"
                  isActive={final.id === currentMatchId}
                />
              )}
            </div>

            {/* Right wing: SF2 ← QF3 + QF4 */}
            <div className="flex items-center">
              <LineConnector reverse />
              <div className="flex items-center py-4">
                {renderBox(sf[1], 'SF2')}
              </div>
              <PairConnector side="right" />
              <div className="flex flex-col justify-between gap-6 py-4">
                {renderBox(qf[2], 'QF3')}
                {renderBox(qf[3], 'QF4')}
              </div>
            </div>
          </div>

          {third && (
            <div className="mt-8 flex flex-col items-center border-t border-dashed border-slate-700/60 pt-6">
              <span className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Third Place Playoff
              </span>
              <MatchBox
                match={third}
                parameters={parameters}
                categories={categories}
                label="Bronze Medal"
                compact
                isActive={third.id === currentMatchId}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** @deprecated Use KnockoutBracketTree */
export function BracketView(
  props: KnockoutBracketTreeProps & { compact?: boolean },
) {
  return <KnockoutBracketTree {...props} />
}
