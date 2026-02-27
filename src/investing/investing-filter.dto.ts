export class InvestingFilters {
  quantityMin?: number;
  quantityMax?: number;

  buyPriceMin?: number;
  buyPriceMax?: number;

  currentPriceMin?: number;
  currentPriceMax?: number;

  symbol?: string;
  type?: string;
  category?: string;
  frequency?: string;
  currency?: string;

  is_automatic?: boolean;
  description?: string;
  order?: string;
  boughtAtMin?: Date;
  boughtAtMax?: Date;
}
