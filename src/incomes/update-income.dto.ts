export class UpdateIncomingDto {
  amount?: number;
  currency?: string;

  source?: string;
  category?: string;
  frequency?: string;

  description?: string;
  received_at?: Date;
}
