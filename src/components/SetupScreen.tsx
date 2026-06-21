import type { Category, Parameter } from '../types/tournament'
import { APP_NAME, formatGroupLabel, PARAMETER_ALTERNATIVES } from '../constants/defaults'

interface SetupScreenProps {
  categories: Category[]
  parameters: Parameter[]
  onUpdateCategory: (id: string, name: string) => void
  onUpdateParameter: (id: string, name: string) => void
  onStart: () => void
}

export function SetupScreen({
  categories,
  parameters,
  onUpdateCategory,
  onUpdateParameter,
  onStart,
}: SetupScreenProps) {
  return (
    <div className="space-y-8">
      <section className="text-center">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Tournament Bracket Tool
        </div>
        <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          {APP_NAME}
        </h2>

        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-slate-700/60 bg-slate-800/40 px-4 py-4 text-left sm:max-w-lg sm:px-5 sm:py-5">
          <h3 className="text-base font-bold uppercase tracking-wider text-cyan-300">
            How this works
          </h3>
          <p className="mt-3 text-[1.05rem] font-medium leading-relaxed text-slate-200 sm:text-[1.2rem]">
            Run your business priorities through a World Cup bracket and find out
            which KPI/Variable matters most.… FIFA style.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Three groups of three parameters each. Every group plays a{' '}
            <span className="font-semibold text-slate-300">round robin</span> —
            each parameter faces every other once. The top two from each group
            advance to the knockout stage.
          </p>
        </div>
      </section>

      <button
        type="button"
        onClick={onStart}
        className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-4 text-lg font-bold text-slate-900 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 active:scale-[0.98]"
      >
        Start Tournament
      </button>

      <p className="rounded-xl border border-slate-700/60 bg-slate-800/40 px-4 py-3 text-center text-sm text-slate-400">
        Parameters below are{' '}
        <span className="font-semibold text-slate-300">pre-filled</span> as
        examples — tap any field to edit before starting.
      </p>

      <section className="space-y-4">
        {categories.map((cat) => {
          const groupParams = parameters.filter((p) => p.categoryId === cat.id)
          return (
            <div
              key={cat.id}
              className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/50"
            >
              <div
                className="flex flex-wrap items-center gap-2 px-4 py-3"
                style={{ borderLeft: `4px solid ${cat.color}` }}
              >
                <span className="text-lg font-black text-white">
                  Group {cat.letter} –
                </span>
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => onUpdateCategory(cat.id, e.target.value)}
                  className="min-w-[120px] flex-1 bg-transparent text-lg font-bold text-white outline-none placeholder:text-slate-500"
                  aria-label={formatGroupLabel(cat)}
                />
              </div>
              <ul className="divide-y divide-slate-700/60 px-4">
                {groupParams.map((param) => (
                  <li key={param.id} className="py-2.5">
                    <input
                      type="text"
                      value={param.name}
                      onChange={(e) =>
                        onUpdateParameter(param.id, e.target.value)
                      }
                      className="w-full bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-500 sm:text-base"
                      aria-label={`Parameter in ${formatGroupLabel(cat)}`}
                    />
                  </li>
                ))}
              </ul>
              {PARAMETER_ALTERNATIVES[cat.letter] && (
                <div className="border-t border-slate-700/60 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Other options to consider
                  </p>
                  <ul className="mt-2 space-y-1">
                    {PARAMETER_ALTERNATIVES[cat.letter].map((option) => (
                      <li
                        key={option}
                        className="text-sm text-slate-500 before:mr-2 before:text-slate-600 before:content-['•']"
                      >
                        {option}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
