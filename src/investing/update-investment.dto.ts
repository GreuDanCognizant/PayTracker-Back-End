export class UpdateInvestingDto {
  symbol?: string;
  name?: string;
  type?: string;

  quantity?: number;
  buy_price?: number;
  current_price?: number;

  category?: string;
  frequency?: string;

  is_automatic?: boolean;
  description?: string;
  bought_at?: Date;
}
