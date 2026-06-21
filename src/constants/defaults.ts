import type { Category, Parameter } from '../types/tournament'

export const APP_NAME = 'Which KPI is king?'
export const APP_LOGO = 'KPI'
/** Public app URL used in "Copy my result" — update when your deploy URL changes */
export const APP_URL = 'https://priority-world-cup.vercel.app'
export const PARAMETERS_PER_GROUP = 3
export const GROUP_COUNT = 3
export const KNOCKOUT_MATCH_COUNT = 6

export const GROUP_COLORS = ['#06b6d4', '#f59e0b', '#10b981'] as const

export const ARCHETYPE_POOL = ['King', 'Maestro', 'Champion'] as const

/** Shuffle archetypes across categories once per tournament run */
export function assignCategoryArchetypes(categories: Category[]): Category[] {
  const shuffled = [...ARCHETYPE_POOL]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return categories.map((cat, i) => ({ ...cat, archetype: shuffled[i] }))
}

export function buildChampionTitle(parameterName: string): string {
  return `The most important variable to you is ${parameterName}`
}

export function buildResultShareText(opts: {
  championName: string
  runnerUpName: string
  runnerUpCategoryName: string
}): string {
  return `My most important business variable is ${opts.championName}. Runner-up: ${opts.runnerUpName} (${opts.runnerUpCategoryName}). Try it yourself: ${APP_URL}`
}

export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'CX', letter: 'A', color: GROUP_COLORS[0] },
  { name: 'Cost', letter: 'B', color: GROUP_COLORS[1] },
  { name: 'Revenue & Profitability', letter: 'C', color: GROUP_COLORS[2] },
]

export const DEFAULT_PARAMETERS: Record<string, string[]> = {
  A: ['Speed', 'Quality', 'Delivery Estimate Accuracy'],
  B: ['VCPU', 'Capex', 'Cost per Package'],
  C: ['Topline revenue growth', 'Margin', 'Retention'],
}

/** Suggested alternates visitors can swap in on the setup screen */
export const PARAMETER_ALTERNATIVES: Record<string, string[]> = {
  A: [
    'Defect Rate',
    'Customer Satisfaction (CSAT)',
    'On-time Delivery',
    'First Response Time',
  ],
  B: [
    'Last Mile Costs',
    'Logistics Cost per Order',
    'Unit Cost',
    'Overhead Allocation',
  ],
  C: [
    'New Customer Penetration',
    'New Business ARR',
    'LTV / CAC',
    'Gross Revenue Retention',
  ],
}

export function formatGroupLabel(category: Pick<Category, 'letter' | 'name'>): string {
  return `Group ${category.letter} - ${category.name}`
}

export function createDefaultSetup(): {
  categories: Category[]
  parameters: Parameter[]
} {
  const categories: Category[] = DEFAULT_CATEGORIES.map((cat, i) => ({
    ...cat,
    id: `cat-${i}`,
  }))

  const parameters: Parameter[] = categories.flatMap((cat) =>
    DEFAULT_PARAMETERS[cat.letter].map((name, i) => ({
      id: `param-${cat.letter}-${i}`,
      name,
      categoryId: cat.id,
    })),
  )

  return { categories, parameters }
}

export const STAGE_LABELS: Record<string, string> = {
  quarter: 'Quarterfinal',
  semi: 'Semifinal',
  third: 'Third Place Playoff',
  final: 'Final',
}

export const MARGIN_SCORES: Record<
  'narrow' | 'comfortable' | 'dominant',
  { winner: number; loser: number }
> = {
  narrow: { winner: 1, loser: 0 },
  comfortable: { winner: 2, loser: 1 },
  dominant: { winner: 3, loser: 1 },
}
