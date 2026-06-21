/** Recommended KPIs keyed by default parameter name (case-insensitive) */
const KPI_BY_PARAMETER: Record<string, string[]> = {
  speed: [
    'Order cycle time (order → ship)',
    'First response time',
    'Same-day / next-day ship %',
    'End-to-end lead time',
  ],
  quality: [
    'Defect rate / first-pass yield',
    'Net Promoter Score (NPS)',
    'Customer complaint rate',
    'Return or rework rate',
  ],
  'delivery estimate accuracy': [
    'On-time delivery % (OTD)',
    'Promise-date adherence',
    'ETA accuracy vs. actual arrival',
    'Schedule adherence',
  ],
  vcpu: [
    'Cost per compute hour',
    'Infrastructure utilization %',
    'Unit economics per workload',
    'Reserved vs. on-demand spend ratio',
  ],
  capex: [
    'ROI on capex projects',
    'Payback period (months)',
    'CapEx as % of revenue',
    'Asset utilization rate',
  ],
  'cost per package': [
    'Fully loaded cost per unit shipped',
    'Pick-and-pack cost per order',
    'Cost per shipment / lane',
    'Fulfillment cost as % of revenue',
  ],
  'topline revenue growth': [
    'Year-over-year revenue growth %',
    'Net revenue retention (NRR)',
    'New logo ARR / bookings',
    'Revenue per active customer',
  ],
  margin: [
    'Gross margin %',
    'Contribution margin by segment',
    'EBITDA margin',
    'Unit margin after variable costs',
  ],
  retention: [
    'Logo retention %',
    'Gross revenue retention (GRR)',
    'Churn rate (logo and revenue)',
    'Customer lifetime value (LTV)',
  ],
}

const KPI_BY_CATEGORY: Record<string, string[]> = {
  cx: [
    'Customer satisfaction (CSAT)',
    'Net Promoter Score (NPS)',
    'On-time delivery %',
    'First-contact resolution rate',
  ],
  cost: [
    'Total cost per unit',
    'Variable cost ratio',
    'Cost variance vs. plan',
    'Operating expense per order',
  ],
  'revenue & profitability': [
    'Revenue growth %',
    'Gross margin %',
    'Customer acquisition cost (CAC)',
    'LTV / CAC ratio',
  ],
}

const GENERIC_KPIS = [
  'Trend vs. prior period',
  'Performance vs. target / plan',
  'Leading indicator tied to business outcome',
  'Variance explained in weekly business review',
]

function normalizeKey(value: string): string {
  return value.trim().toLowerCase()
}

export function getKpiRecommendations(
  parameterName: string,
  categoryName?: string,
): string[] {
  const byParam = KPI_BY_PARAMETER[normalizeKey(parameterName)]
  if (byParam) return byParam

  const byCategory = categoryName
    ? KPI_BY_CATEGORY[normalizeKey(categoryName)]
    : undefined
  if (byCategory) return byCategory

  return GENERIC_KPIS
}
