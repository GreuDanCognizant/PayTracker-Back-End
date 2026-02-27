/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
// --- Currency helpers ---

import { convertCurrency } from './convertCurrency';
import { currencyRates } from './currencyRates';

export function rateFor(currency: string): number {
  return currencyRates?.[currency] ?? 1;
}

export function toUSD(amount: number, currency: string): number {
  return convertCurrency(amount, rateFor(currency));
}

export function investedValue(inv: any): number {
  return toUSD(inv.buy_price, inv.currency) * inv.quantity;
}

export function currentValue(inv: any): number {
  return toUSD(inv.current_price, inv.currency) * inv.quantity;
}

export function gain(inv: any): number {
  return currentValue(inv) - investedValue(inv);
}

export function gainPercent(inv: any): number {
  const invested = investedValue(inv);
  return invested === 0 ? 0 : (gain(inv) / invested) * 100;
}

export function sumInvested(arr: any[]): number {
  return arr.reduce((n, inv) => n + investedValue(inv), 0);
}

export function sumCurrent(arr: any[]): number {
  return arr.reduce((n, inv) => n + currentValue(inv), 0);
}

export function sumGain(arr: any[]): number {
  return arr.reduce((n, inv) => n + gain(inv), 0);
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function buildSymbolMap(
  investments: any[],
): Record<string, { invested: number; current: number; gain: number }> {
  return investments.reduce(
    (acc, inv) => {
      const invested = investedValue(inv);
      const current = currentValue(inv);
      const g = current - invested;

      if (!acc[inv.symbol]) {
        acc[inv.symbol] = { invested: 0, current: 0, gain: 0 };
      }

      acc[inv.symbol].invested += invested;
      acc[inv.symbol].current += current;
      acc[inv.symbol].gain += g;

      return acc;
    },
    {} as Record<string, { invested: number; current: number; gain: number }>,
  );
}
