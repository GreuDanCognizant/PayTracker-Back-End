/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Incoming } from 'src/entities/entities/Incoming';
import { Investing } from 'src/entities/entities/Investing';
import { Payment } from 'src/entities/entities/Payments';
import { convertCurrency } from 'src/utils/convertCurrency';
import { currencyRates } from 'src/utils/currencyRates';
import { DataSource, In, MoreThanOrEqual, Repository } from 'typeorm';
import { GuestDashboardTop10, MetricSummary } from './guest-metrics.dto';

@Injectable()
export class GuestService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Incoming)
    private readonly incomingRepo: Repository<Incoming>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Investing)
    private readonly investingRepo: Repository<Investing>,
  ) {}

  async getGuestDashboardTop10(): Promise<GuestDashboardTop10> {
    const userIds = await this.getTopUserIds(10);
    if (userIds.length === 0) return this.emptyGuestDashboardTop10();

    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday as start

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const startOfHeatmap = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const weeksBack = 11;
    const startOf12Weeks = new Date(startOfWeek);
    startOf12Weeks.setDate(startOfWeek.getDate() - weeksBack * 7);

    const [incomings, payments, investings] = await Promise.all([
      this.incomingRepo.find({
        where: {
          user: { id: In(userIds) },
          received_at: MoreThanOrEqual(startOfYear),
        },
      }),
      this.paymentRepo.find({
        where: {
          user: { id: In(userIds) },
          created_at: MoreThanOrEqual(startOfYear),
        },
      }),
      this.investingRepo.find({
        where: {
          user: { id: In(userIds) },
          bought_at: MoreThanOrEqual(startOfYear),
        },
      }),
    ]);

    const usdIncome = (i: Incoming) =>
      convertCurrency(Number(i.amount), currencyRates[i.currency]);
    const usdPayment = (p: Payment) =>
      convertCurrency(Number(p.amount), currencyRates[p.currency]);
    const investedValue = (inv: Investing) =>
      convertCurrency(
        Number(inv.quantity) * Number(inv.buy_price),
        currencyRates[inv.currency],
      );
    const currentValue = (inv: Investing) =>
      convertCurrency(
        Number(inv.quantity) * Number(inv.current_price),
        currencyRates[inv.currency],
      );
    const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

    const incomesSummary: MetricSummary = {
      today: sumByDate(incomings, 'received_at', startOfToday, usdIncome),
      week: sumByDate(incomings, 'received_at', startOfWeek, usdIncome),
      month: sumByDate(incomings, 'received_at', startOfMonth, usdIncome),
      year: sumByDate(incomings, 'received_at', startOfYear, usdIncome),
    };

    const paymentsSummary: MetricSummary = {
      today: sumByDate(payments, 'created_at', startOfToday, usdPayment),
      week: sumByDate(payments, 'created_at', startOfWeek, usdPayment),
      month: sumByDate(payments, 'created_at', startOfMonth, usdPayment),
      year: sumByDate(payments, 'created_at', startOfYear, usdPayment),
    };

    const investingSummary: MetricSummary = {
      today: sumByDate(investings, 'bought_at', startOfToday, investedValue),
      week: sumByDate(investings, 'bought_at', startOfWeek, investedValue),
      month: sumByDate(investings, 'bought_at', startOfMonth, investedValue),
      year: sumByDate(investings, 'bought_at', startOfYear, investedValue),
    };

    const paymentsByCategoryMTD = Object.entries(
      payments
        .filter((p) => new Date(p.created_at) >= startOfMonth)
        .reduce(
          (acc, p) => {
            const key = p.category ?? 'Uncategorized';
            acc[key] = (acc[key] || 0) + usdPayment(p);
            return acc;
          },
          {} as Record<string, number>,
        ),
    )
      .map(([category, amount]) => ({ category, amount: r2(amount) }))
      .sort((a, b) => b.amount - a.amount);

    const incomesBySourceYTD = Object.entries(
      incomings
        .filter((i) => new Date(i.received_at) >= startOfYear)
        .reduce(
          (acc, i) => {
            const key = i.source ?? 'Other';
            acc[key] = (acc[key] || 0) + usdIncome(i);
            return acc;
          },
          {} as Record<string, number>,
        ),
    )
      .map(([source, amount]) => ({ source, amount: r2(amount) }))
      .sort((a, b) => b.amount - a.amount);

    const investingAllocation = Object.entries(
      investings.reduce(
        (acc, inv) => {
          const key = inv.type ?? 'Other';
          acc[key] = (acc[key] || 0) + currentValue(inv);
          return acc;
        },
        {} as Record<string, number>,
      ),
    )
      .map(([label, value]) => ({ label, value: r2(value) }))
      .sort((a, b) => b.value - a.value);

    const weekKeys: string[] = [];
    for (let i = 0; i <= weeksBack; i++) {
      const d = new Date(startOf12Weeks);
      d.setDate(startOf12Weeks.getDate() + i * 7);
      weekKeys.push(weekKey(d));
    }

    const inflowByWeek = groupSumByWeek(
      incomings,
      'received_at',
      usdIncome,
      startOf12Weeks,
    );
    const outflowByWeek = groupSumByWeek(
      payments,
      'created_at',
      usdPayment,
      startOf12Weeks,
    );

    const weeklyInflowOutflow = weekKeys.map((wk) => ({
      week: wk,
      inflow: r2(inflowByWeek.get(wk) || 0),
      outflow: r2(outflowByWeek.get(wk) || 0),
    }));

    const paymentsHeatmap30d = buildHeatmap(
      payments.filter((p) => new Date(p.created_at) >= startOfHeatmap),
      'created_at',
      usdPayment,
    );

    const bySymbol = investings.reduce((acc, inv) => {
      const sym = inv.symbol;
      const qty = Number(inv.quantity);
      const cost = investedValue(inv);
      const value = currentValue(inv);
      const node = acc.get(sym) || { qty: 0, cost: 0, value: 0 };
      node.qty += qty;
      node.cost += cost;
      node.value += value;
      acc.set(sym, node);
      return acc;
    }, new Map<string, { qty: number; cost: number; value: number }>());

    const movers = Array.from(bySymbol.entries()).map(([symbol, v]) => {
      const pl = v.value - v.cost;
      const plPct = v.cost > 0 ? (pl / v.cost) * 100 : 0;
      return {
        symbol,
        qty: r2(v.qty),
        cost: r2(v.cost),
        value: r2(v.value),
        pl: r2(pl),
        plPct: r2(plPct),
      };
    });

    const topGainers = [...movers]
      .sort((a, b) => b.plPct - a.plPct)
      .slice(0, 5);
    const topLosers = [...movers].sort((a, b) => a.plPct - b.plPct).slice(0, 5);

    const result: GuestDashboardTop10 = {
      incomes: {
        today: r2(incomesSummary.today),
        week: r2(incomesSummary.week),
        month: r2(incomesSummary.month),
        year: r2(incomesSummary.year),
      },
      payments: {
        today: r2(paymentsSummary.today),
        week: r2(paymentsSummary.week),
        month: r2(paymentsSummary.month),
        year: r2(paymentsSummary.year),
      },
      investing: {
        today: r2(investingSummary.today),
        week: r2(investingSummary.week),
        month: r2(investingSummary.month),
        year: r2(investingSummary.year),
      },
      dist: {
        paymentsByCategoryMTD,
        incomesBySourceYTD,
        investingAllocation,
      },
      charts: {
        weeklyInflowOutflow,
      },
      extras: {
        paymentsHeatmap30d,
        topGainers,
        topLosers,
      },
    };

    return result;
  }

  private async getTopUserIds(limit = 10): Promise<number[]> {
    const safeLimit = Math.max(1, Math.min(limit, 50));
    const sql = `
      WITH agg AS (
        SELECT user_id, SUM(amount)::numeric AS total FROM incomings GROUP BY user_id
        UNION ALL
        SELECT user_id, SUM(amount)::numeric AS total FROM payments  GROUP BY user_id
        UNION ALL
        SELECT user_id, SUM(quantity * buy_price)::numeric AS total FROM investings GROUP BY user_id
      )
      SELECT user_id
      FROM agg
      GROUP BY user_id
      ORDER BY SUM(total) DESC
      LIMIT $1;
    `;
    const rows: { user_id: number }[] = await this.dataSource.query(sql, [
      safeLimit,
    ]);
    return rows.map((r) => Number(r.user_id));
  }

  private emptyGuestDashboardTop10(): GuestDashboardTop10 {
    return {
      incomes: { today: 0, week: 0, month: 0, year: 0 },
      payments: { today: 0, week: 0, month: 0, year: 0 },
      investing: { today: 0, week: 0, month: 0, year: 0 },
      dist: {
        paymentsByCategoryMTD: [],
        incomesBySourceYTD: [],
        investingAllocation: [],
      },
      charts: {
        weeklyInflowOutflow: [],
      },
      extras: {
        paymentsHeatmap30d: [],
        topGainers: [],
        topLosers: [],
      },
    };
  }
}
function sumByDate<T>(
  items: T[],
  dateKey: keyof T,
  windowStart: Date,
  amountFn: (x: T) => number,
): number {
  const t0 = windowStart.getTime();
  return items.reduce((sum, it: any) => {
    const t = new Date(it[dateKey]).getTime();
    if (t >= t0) sum += amountFn(it);
    return sum;
  }, 0);
}

function groupSumByWeek<T>(
  items: T[],
  dateKey: keyof T,
  amountFn: (x: T) => number,
  since: Date,
): Map<string, number> {
  const res = new Map<string, number>();
  const tSince = since.getTime();
  for (const it of items as any[]) {
    const d = new Date(it[dateKey]);
    if (d.getTime() < tSince) continue;
    const key = weekKey(d);
    res.set(key, (res.get(key) || 0) + amountFn(it));
  }
  return res;
}

function weekKey(d: Date): string {
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  start.setDate(d.getDate() - d.getDay());
  const y = start.getFullYear();
  const m = String(start.getMonth() + 1).padStart(2, '0');
  const day = String(start.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildHeatmap<T>(
  items: T[],
  dateKey: keyof T,
  amountFn: (x: T) => number,
): { weekday: number; hour: number; amount: number }[] {
  const grid = new Map<string, number>();
  for (const it of items as any[]) {
    const d = new Date(it[dateKey]);
    const w = d.getDay();
    const h = d.getHours();
    const key = `${w}-${h}`;
    grid.set(key, (grid.get(key) || 0) + amountFn(it));
  }
  const out: { weekday: number; hour: number; amount: number }[] = [];
  for (const [k, amount] of grid.entries()) {
    const [w, h] = k.split('-').map(Number);
    out.push({
      weekday: w,
      hour: h,
      amount: Math.round((amount + Number.EPSILON) * 100) / 100,
    });
  }
  out.sort((a, b) => a.weekday - b.weekday || a.hour - b.hour);
  return out;
}
