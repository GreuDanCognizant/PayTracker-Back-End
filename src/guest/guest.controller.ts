/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get } from '@nestjs/common';
import { GuestService } from './guest.service';
import { GuestDashboardTop10 } from './guest-metrics.dto';

@Controller('guest')
export class GuestController {
  constructor(private readonly service: GuestService) {}

  @Get('/metrics')
  getGuestMetrics(): Promise<GuestDashboardTop10> {
    return this.service.getGuestDashboardTop10();
  }
}
