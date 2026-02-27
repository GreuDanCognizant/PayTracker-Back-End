import { Investing } from 'src/entities/entities/Investing';
import { SymbolGain } from './symbol-gain.dto';

export class InvestingMetrics {
  todayInvested: number;
  thisWeekInvested: number;
  thisMonthInvested: number;
  thisYearInvested: number;

  gainsToday: number;
  gainsThisWeek: number;
  gainsThisMonth: number;
  gainsThisYear: number;

  gainsBySymbol: SymbolGain[];
  mostProfitable: {
    investment: Investing | null;
    gain: number;
    gainPercent: number;
  };
  biggestLoss: {
    investment: Investing | null;
    gain: number;
    gainPercent: number;
  };

  overallInvested: number;
  overallCurrentValue: number;
  overallGain: number;
  overallGainPercent: number;
}
