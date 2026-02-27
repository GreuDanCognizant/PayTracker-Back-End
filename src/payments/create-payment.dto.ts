export class CreatePaymentDto {
  amount: number;
  currency?: string;
  payment_method?: string;
  status?: string;
  description?: string;
  category?: string;
  frequency?: string;
}
