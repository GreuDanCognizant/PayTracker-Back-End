/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { convertCurrency } from './convertCurrency';
import { currencyRates } from './currencyRates';

export const sumUSD = (items: any[]) =>
  items.reduce((total, p) => {
    const rate = currencyRates[p.currency];
    const usdAmount = convertCurrency(p.amount, rate);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return total + usdAmount;
  }, 0);
