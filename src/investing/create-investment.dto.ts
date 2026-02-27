export class CreateInvestingDto {
  symbol: string;
  name: string;
  type: string;

  quantity: number;
  buy_price: number;
  current_price: number;
  currency: string;

  category: string;
  frequency?: string;

  description?: string;
  bought_at?: Date;
}
