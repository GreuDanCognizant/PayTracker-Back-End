/* eslint-disable @typescript-eslint/no-unsafe-argument */

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from 'src/entities/entities/Payments';
import { User } from 'src/entities/entities/User';
import {
  Between,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreatePaymentDto } from './create-payment.dto';
import { UpdatePaymentDto } from './update-payment.dto';
import { PaymentFilters } from './payment-filters.dto';
import { CreatePaymentMetrics } from './create-metrics.dto';
import { currencyRates } from 'src/utils/currencyRates';
import { convertCurrency } from 'src/utils/convertCurrency';
import { sumUSD } from 'src/utils/sumUSD';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(userId: number, dto: CreatePaymentDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const amount = Number(dto.amount ?? 0);

    user.balance = user.balance - convertCurrency(amount, currencyRates['USD']);

    await this.userRepo.save(user);

    const payment = this.paymentRepo.create({
      ...dto,
      user: { id: userId },
      category: dto.category ?? null,
      frequency: dto.frequency ?? 'one-time',
    });

    return this.paymentRepo.save(payment);
  }

  findAll() {
    return this.paymentRepo.find({
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
  }

  async findPaymentsByUserId(id: number, filters?: PaymentFilters) {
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
      if (filters.status) where.status = ILike(`%${filters.status}%`);
      if (filters.category) where.category = ILike(`%${filters.category}%`);
      if (filters.frequency)
        where.frequency = ILike(`%${filters.frequency.replace('_', '-')}%`);
      if (filters.payment) where.payment_method = ILike(`%${filters.payment}%`);
      if (filters.description) {
        where.description = ILike(`%${filters.description}%`);
      }
      return this.paymentRepo.find({
        where,
        relations: ['user'],
        order: { created_at: filters?.order === 'ASC' ? 'ASC' : 'DESC' },
      });
    } else
      return this.paymentRepo.find({
        where: { user: { id } },
        relations: ['user'],
      });
  }

  async update(id: number, dto: UpdatePaymentDto) {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');

    Object.assign(payment, dto);
    return this.paymentRepo.save(payment);
  }

  async getPaymentsMetricsByUserId(
    userId: number,
  ): Promise<CreatePaymentMetrics> {
    let today = 0;
    let week = 0;
    let month = 0;
    let year = 0;
    let overallPayments = 0;

    const payments = await this.paymentRepo.find({
      where: { user: { id: userId } },
    });

    payments.filter(Boolean);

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

    const todayPayments = payments.filter(
      (p) => new Date(p.created_at) >= startOfToday,
    );
    today = sumUSD(todayPayments);

    const weekPayments = payments.filter(
      (p) => new Date(p.created_at) >= startOfWeek,
    );
    week = sumUSD(weekPayments);

    const monthPayments = payments.filter(
      (p) => new Date(p.created_at) >= startOfMonth,
    );
    month = sumUSD(monthPayments);

    const yearPayments = payments.filter(
      (p) => new Date(p.created_at) >= startOfYear,
    );
    year = sumUSD(yearPayments);

    const categoriesMap = payments.reduce(
      (acc, p) => {
        const currency = p.currency;
        const rate = currencyRates[currency];

        if (!rate) {
          console.log('ok');
        }

        const usdAmount = convertCurrency(p.amount, rate);

        const category = p.category ?? 'Uncategorized';

        acc[category] = (acc[category] || 0) + usdAmount;

        return acc;
      },
      {} as Record<string, number>,
    );

    const categories: { category: string; amount: number }[] = Object.entries(
      categoriesMap,
    ).map(([category, amount]) => ({
      category,
      amount,
    }));

    const topPaymentThisMonth =
      monthPayments.length > 0
        ? monthPayments.reduce(
            (max, p) => {
              const usdAmount = convertCurrency(
                p.amount,
                currencyRates[p.currency],
              );

              return usdAmount > max.usdAmount
                ? { payment: p, usdAmount }
                : max;
            },
            { payment: null, usdAmount: 0 },
          )
        : { payment: null, usdAmount: 0 };

    overallPayments = sumUSD(payments);

    return {
      today,
      week,
      month,
      year,
      categories,
      topPaymentThisMonth,
      overallPayments,
    };
  }

  async remove(id: number) {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');

    return this.paymentRepo.remove(payment);
  }
}
