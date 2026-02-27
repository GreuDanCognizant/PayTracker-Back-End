import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { CreatePaymentDto } from './create-payment.dto';
import { PaymentsService } from './payment.service';
import { UpdatePaymentDto } from './update-payment.dto';
import { Payment } from 'src/entities/entities/Payments';
import { PaymentFilters } from './payment-filters.dto';
import { CreatePaymentMetrics } from './create-metrics.dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('/create')
  create(@Req() req: Request, @Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(req.cookies.userId, dto);
  }

  @Get()
  findAll() {
    return this.paymentsService.findAll();
  }

  @Get('/filters')
  findByUserIdWithFilters(
    @Req() req: Request,
    @Query() filters?: PaymentFilters,
  ): Promise<Payment[]> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userId = req.cookies.userId;
    return this.paymentsService.findPaymentsByUserId(userId, filters);
  }

  @Get('/metrics')
  metricsByUserId(@Req() req: Request): Promise<CreatePaymentMetrics> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userId = req.cookies.userId;
    if (!userId) {
      throw new UnauthorizedException('No userId cookie — not authenticated');
    }
    return this.paymentsService.getPaymentsMetricsByUserId(req.cookies.userId);
  }

  @Patch('/update')
  update(@Query('id') id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentsService.update(+id, dto);
  }

  @Delete('/delete')
  remove(@Query('id') id: number) {
    return this.paymentsService.remove(+id);
  }
}
