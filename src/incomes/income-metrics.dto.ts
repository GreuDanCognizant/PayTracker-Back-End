import { Incoming } from 'src/entities/entities/Incoming';

export interface IncomeMetrics {
  today: number;
  thisWeek: number;
  lastWeek: number;
  thisMonth: number;
  lastMonth: number;
  thisYear: number;

  bySource: { source: string; amount: number }[];

  biggestIncomeThisMonth: {
    income: Incoming | null;
    usdAmount: number | null;
  };

  monthGrowth: {
    percentage: number;
    difference: number;
  };
  overallIncomes: number;
}
