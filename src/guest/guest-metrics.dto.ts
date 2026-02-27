export class MetricSummary {
  today: number;
  week: number;
  month: number;
  year: number;
}

export class GuestDashboardTop10 {
  incomes: MetricSummary;
  payments: MetricSummary;
  investing: MetricSummary;
  dist: {
    paymentsByCategoryMTD: { category: string; amount: number }[];
    incomesBySourceYTD: { source: string; amount: number }[];
    investingAllocation: { label: string; value: number }[];
  };
  charts: {
    weeklyInflowOutflow: { week: string; inflow: number; outflow: number }[];
  };
  extras: {
    paymentsHeatmap30d: { weekday: number; hour: number; amount: number }[];
    topGainers: {
      symbol: string;
      qty: number;
      cost: number;
      value: number;
      pl: number;
      plPct: number;
    }[];
    topLosers: {
      symbol: string;
      qty: number;
      cost: number;
      value: number;
      pl: number;
      plPct: number;
    }[];
  };
}
