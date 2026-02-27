/* eslint-disable @typescript-eslint/no-unsafe-assignment */

/* eslint-disable @typescript-eslint/no-unsafe-call */

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Investing } from 'src/entities/entities/Investing';
import {
  Between,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreateInvestingDto } from './create-investment.dto';
import { UpdateInvestingDto } from './update-investment.dto';
import { InvestingFilters } from './investing-filter.dto';
import { InvestingMetrics } from './investments-metrics.dto';
import {
  round2,
  sumInvested,
  sumGain,
  currentValue,
  gain,
  gainPercent,
  sumCurrent,
  investedValue,
} from 'src/utils/invests-helpers';
import { User } from 'src/entities/entities/User';
import { currencyRates } from 'src/utils/currencyRates';
import { convertCurrency } from 'src/utils/convertCurrency';

/* eslint-disable @typescript-eslint/no-unsafe-member-access */
@Injectable()
export class InvestingsService {
  constructor(
    @InjectRepository(Investing)
    private repo: Repository<Investing>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(userId: number, dto: CreateInvestingDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const amount = Number(dto.current_price);
    if (isNaN(amount)) {
      throw new BadRequestException('Invalid income amount');
    }

    user.balance =
      convertCurrency(amount, currencyRates['USD']) + Number(user.balance);

    await this.userRepo.save(user);

    const investing = this.repo.create({
      ...dto,
      user: { id: userId },
    });
    return this.repo.save(investing);
  }

  async findAllByUser(userId: number, filters: InvestingFilters) {
    if (filters) {
      const where: any = { user: { id: userId } };
      let min = Number(filters.quantityMin);
      let max = Number(filters.quantityMax);
      if (
        filters.quantityMax !== undefined &&
        filters.quantityMin !== undefined &&
        max > min
      ) {
        where.quantity = Between(min, max);
        console.log(min);
        console.log(max);
      } else if (
        filters.quantityMin !== undefined &&
        filters.quantityMax !== undefined &&
        max < min
      ) {
        where.quantity = Between(max, min);
      } else if (filters.quantityMin !== undefined) {
        where.quantity = MoreThanOrEqual(min);
      } else if (filters.quantityMax !== undefined) {
        where.quantity = LessThanOrEqual(max);
      }
      min = Number(filters.buyPriceMin);
      max = Number(filters.buyPriceMax);
      if (
        filters.buyPriceMin !== undefined &&
        filters.buyPriceMax !== undefined &&
        max > min
      ) {
        where.buy_price = Between(min, max);
        console.log(min);
        console.log(max);
      } else if (
        filters.buyPriceMin !== undefined &&
        filters.buyPriceMax !== undefined &&
        max < min
      ) {
        where.buy_price = Between(max, min);
      } else if (filters.buyPriceMin !== undefined) {
        where.buy_price = MoreThanOrEqual(min);
      } else if (filters.buyPriceMax !== undefined) {
        where.buy_price = LessThanOrEqual(max);
      }
      min = Number(filters.currentPriceMin);
      max = Number(filters.currentPriceMax);
      if (
        filters.currentPriceMin !== undefined &&
        filters.currentPriceMax !== undefined &&
        max > min
      ) {
        where.current_price = Between(min, max);
      } else if (
        filters.currentPriceMin !== undefined &&
        filters.currentPriceMax !== undefined &&
        max < min
      ) {
        where.current_price = Between(max, min);
      } else if (filters.currentPriceMin !== undefined) {
        where.current_price = MoreThanOrEqual(min);
      } else if (filters.currentPriceMax !== undefined) {
        where.current_price = LessThanOrEqual(max);
      }

      if (filters.symbol) where.symbol = ILike(`%${filters.symbol}%`);
      if (filters.description && filters.description.trim() !== '') {
        where.name = ILike(`%${filters.description}%`);
      }
      if (filters.type) where.type = ILike(`%${filters.type}%`);
      if (filters.category) where.category = ILike(`%${filters.category}%`);
      if (filters.currency) where.currency = ILike(`%${filters.currency}%`);

      if (filters.frequency)
        where.frequency = ILike(`%${filters.frequency.replace('_', '-')}%`);

      if (filters.is_automatic !== undefined)
        where.is_automatic = filters.is_automatic;

      if (filters.description) where.name = ILike(`%${filters.description}%`);

      return this.repo.find({
        where,
        relations: ['user'],
        order: { created_at: filters.order === 'ASC' ? 'ASC' : 'DESC' },
      });
    }

    return this.repo.find({
      where: { user: { id: userId } },
      relations: ['user'],
      order: { bought_at: 'DESC' },
    });
  }

  async getMetricsByUserId(userId: number): Promise<InvestingMetrics> {
    const investments = await this.repo.find({
      where: { user: { id: userId } },
      relations: ['user'],
      order: { bought_at: 'DESC' },
    });

    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const todayInv = investments.filter(
      (i) => new Date(i.bought_at) >= startOfToday,
    );
    const weekInv = investments.filter(
      (i) => new Date(i.bought_at) >= startOfWeek,
    );
    const monthInv = investments.filter(
      (i) => new Date(i.bought_at) >= startOfMonth,
    );
    const yearInv = investments.filter(
      (i) => new Date(i.bought_at) >= startOfYear,
    );

    const todayInvested = round2(sumInvested(todayInv));
    const thisWeekInvested = round2(sumInvested(weekInv));
    const thisMonthInvested = round2(sumInvested(monthInv));
    const thisYearInvested = round2(sumInvested(yearInv));

    const gainsToday = round2(sumGain(todayInv));
    const gainsThisWeek = round2(sumGain(weekInv));
    const gainsThisMonth = round2(sumGain(monthInv));
    const gainsThisYear = round2(sumGain(yearInv));

    const symbolMap = investments.reduce(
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

    const gainsBySymbol = Object.entries(symbolMap).map(([symbol, v]) => {
      const gainPercent = v.invested === 0 ? 0 : (v.gain / v.invested) * 100;
      return {
        symbol,
        invested: round2(v.invested),
        current: round2(v.current),
        gain: round2(v.gain),
        gainPercent: round2(gainPercent),
      };
    });

    const mostProfitable =
      investments.length > 0
        ? investments.reduce(
            (max, i) => {
              const g = gain(i);
              if (g > max.gain) {
                return {
                  investment: i,
                  gain: round2(g),
                  gainPercent: round2(gainPercent(i)),
                };
              }
              return max;
            },
            {
              investment: null as any,
              gain: Number.NEGATIVE_INFINITY,
              gainPercent: 0,
            },
          )
        : { investment: null, gain: 0, gainPercent: 0 };

    const biggestLoss =
      investments.length > 0
        ? investments.reduce(
            (min, i) => {
              const g = gain(i);
              if (g < min.gain) {
                return {
                  investment: i,
                  gain: round2(g),
                  gainPercent: round2(gainPercent(i)),
                };
              }
              return min;
            },
            {
              investment: null as any,
              gain: Number.POSITIVE_INFINITY,
              gainPercent: 0,
            },
          )
        : { investment: null, gain: 0, gainPercent: 0 };

    const normalizedMostProfitable = mostProfitable.investment
      ? mostProfitable
      : { investment: null, gain: 0, gainPercent: 0 };
    const normalizedBiggestLoss = biggestLoss.investment
      ? biggestLoss
      : { investment: null, gain: 0, gainPercent: 0 };

    const overallInvested = round2(sumInvested(investments));
    const overallCurrentValue = round2(sumCurrent(investments));
    const overallGain = round2(overallCurrentValue - overallInvested);
    const overallGainPercent =
      overallInvested === 0 ? 0 : round2((overallGain / overallInvested) * 100);

    return {
      todayInvested,
      thisWeekInvested,
      thisMonthInvested,
      thisYearInvested,

      gainsToday,
      gainsThisWeek,
      gainsThisMonth,
      gainsThisYear,

      gainsBySymbol,

      mostProfitable: normalizedMostProfitable,
      biggestLoss: normalizedBiggestLoss,

      overallInvested,
      overallCurrentValue,
      overallGain,
      overallGainPercent,
    };
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  update(id: number, dto: UpdateInvestingDto) {
    return this.repo.update(id, dto);
  }

  remove(id: number) {
    return this.repo.delete(id);
  }
}
