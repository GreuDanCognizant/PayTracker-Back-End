/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Incoming } from 'src/entities/entities/Incoming';
import {
  Between,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreateIncomingDto } from './create-income.dto';
import { UpdateIncomingDto } from './update-income.dto';
import { IncomingFilters } from './incoming-filters.dto';
import { convertCurrency } from 'src/utils/convertCurrency';
import { currencyRates } from 'src/utils/currencyRates';
import { sumUSD } from 'src/utils/sumUSD';
import { IncomeMetrics } from './income-metrics.dto';
import { User } from 'src/entities/entities/User';

@Injectable()
export class IncomingsService {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    @InjectRepository(Incoming)
    private repo: Repository<Incoming>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(userId: number, dto: CreateIncomingDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const amount = Number(dto.amount);
    if (isNaN(amount)) {
      throw new BadRequestException('Invalid income amount');
    }

    user.balance =
      convertCurrency(amount, currencyRates['USD']) + Number(user.balance);

    await this.userRepo.save(user);

    const incoming = this.repo.create({
      ...dto,
      user: { id: userId },
    });

    return this.repo.save(incoming);
  }

  findAllByUser(id: number, filters?: IncomingFilters) {
    if (filters) {
      const where: any = { user: { id } };

      const min = Number(filters.amountMin);
      const max = Number(filters.amountMax);

      if (
        filters.amountMin !== undefined &&
        filters.amountMax !== undefined &&
        max > min
      ) {
        where.amount = Between(min, max);
      } else if (
        filters.amountMin !== undefined &&
        filters.amountMax !== undefined &&
        max < min
      ) {
        where.amount = Between(max, min);
      } else if (filters.amountMin !== undefined) {
        where.amount = MoreThanOrEqual(min);
      } else if (filters.amountMax !== undefined) {
        where.amount = LessThanOrEqual(max);
      }

      if (filters.currency) where.currency = ILike(`%${filters.currency}%`);

      if (filters.source) where.source = ILike(`%${filters.source}%`);

      if (filters.category) where.category = ILike(`%${filters.category}%`);

      if (filters.frequency)
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        where.frequency = ILike(`%${filters.frequency.replace('_', '-')}%`);

      if (filters.is_automatic !== undefined)
        where.is_automatic = filters.is_automatic;

      if (filters.description)
        where.description = ILike(`%${filters.description}%`);

      if (filters.receivedAtMin && filters.receivedAtMax) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        const minDate = new Date(filters.receivedAtMin);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        const maxDate = new Date(filters.receivedAtMax);

        if (maxDate > minDate) {
          where.received_at = Between(minDate, maxDate);
        } else {
          where.received_at = Between(maxDate, minDate);
        }
      } else if (filters.receivedAtMin) {
        where.received_at = MoreThanOrEqual(filters.receivedAtMin);
      } else if (filters.receivedAtMax) {
        where.received_at = LessThanOrEqual(filters.receivedAtMax);
      }

      return this.repo.find({
        where,
        relations: ['user'],
        order: { created_at: filters?.order === 'ASC' ? 'ASC' : 'DESC' },
      });
    }

    return this.repo.find({
      where: { user: { id } },
      relations: ['user'],
      order: { received_at: 'DESC' },
    });
  }

  async getMetricsByUser(userId: number): Promise<IncomeMetrics> {
    const incomes = await this.repo.find({
      where: { user: { id: userId } },
      relations: ['user'],
      order: { received_at: 'DESC' },
    });

    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

    const endOfLastWeek = new Date(startOfWeek);
    endOfLastWeek.setDate(endOfLastWeek.getDate() - 1);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const todayIncomes = incomes.filter(
      (i) => new Date(i.received_at) >= startOfToday,
    );
    const thisWeekIncomes = incomes.filter(
      (i) => new Date(i.received_at) >= startOfWeek,
    );
    const lastWeekIncomes = incomes.filter(
      (i) =>
        new Date(i.received_at) >= startOfLastWeek &&
        new Date(i.received_at) <= endOfLastWeek,
    );
    const thisMonthIncomes = incomes.filter(
      (i) => new Date(i.received_at) >= startOfMonth,
    );
    const lastMonthIncomes = incomes.filter(
      (i) =>
        new Date(i.received_at) >= startOfLastMonth &&
        new Date(i.received_at) <= endOfLastMonth,
    );
    const thisYearIncomes = incomes.filter(
      (i) => new Date(i.received_at) >= startOfYear,
    );

    const today = sumUSD(todayIncomes);
    const thisWeek = sumUSD(thisWeekIncomes);
    const lastWeek = sumUSD(lastWeekIncomes);
    const thisMonth = sumUSD(thisMonthIncomes);
    const lastMonth = sumUSD(lastMonthIncomes);
    const thisYear = sumUSD(thisYearIncomes);
    const overallIncomes = sumUSD(incomes);

    const sourceMap = incomes.reduce(
      (acc, i) => {
        const rate = currencyRates[i.currency];
        const usdAmount = convertCurrency(i.amount, rate);

        acc[i.source] = (acc[i.source] || 0) + usdAmount;
        return acc;
      },
      {} as Record<string, number>,
    );

    const bySource: { source: string; amount: number }[] = Object.entries(
      sourceMap,
    ).map(([source, amount]) => ({ source, amount }));

    const biggestIncomeThisMonth =
      thisMonthIncomes.length > 0
        ? thisMonthIncomes.reduce(
            (max, i) => {
              const usdAmount = convertCurrency(
                i.amount,
                currencyRates[i.currency],
              );
              return usdAmount > max.usdAmount ? { income: i, usdAmount } : max;
            },
            { income: null, usdAmount: 0 },
          )
        : { income: null, usdAmount: 0 };

    const difference = thisMonth - lastMonth;
    const percentage = lastMonth === 0 ? 100 : (difference / lastMonth) * 100;

    const monthGrowth = {
      percentage: Number(percentage.toFixed(2)),
      difference: Number(difference.toFixed(2)),
    };

    return {
      today,
      thisWeek,
      lastWeek,
      thisMonth,
      lastMonth,
      thisYear,
      overallIncomes,
      bySource,
      biggestIncomeThisMonth,
      monthGrowth,
    };
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  update(id: number, dto: UpdateIncomingDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.repo.update(id, dto);
  }

  remove(id: number) {
    return this.repo.delete(id);
  }
}
