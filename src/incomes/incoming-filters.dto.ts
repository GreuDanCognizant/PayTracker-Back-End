export class IncomingFilters {
  amountMin?: number;
  amountMax?: number;

  currency?: string;
  source?: string;
  category?: string;
  frequency?: string;

  is_automatic?: boolean;
  description?: string;
  order?: string;
  receivedAtMin?: Date;
  receivedAtMax?: Date;
}
