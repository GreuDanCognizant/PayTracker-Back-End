import { PartialType } from '@nestjs/mapped-types';
import { CreatePaymentDto } from './create-payment.dto';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
export class UpdatePaymentDto extends PartialType(CreatePaymentDto) {}
