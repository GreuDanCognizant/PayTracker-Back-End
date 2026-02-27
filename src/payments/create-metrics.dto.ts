import { Payment } from 'src/entities/entities/Payments';

export class CreatePaymentMetrics {
  today: number;
  week: number;
  month: number;
  year: number;
  categories: { category: string; amount: number }[];
  topPaymentThisMonth:
    | {
        payment: null;
        usdAmount: number;
      }
    | {
        payment: Payment;
        usdAmount: number;
      };
  overallPayments: number;
}
