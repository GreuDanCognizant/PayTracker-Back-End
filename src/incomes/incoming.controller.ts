/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  Delete,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { CreateIncomingDto } from './create-income.dto';
import { IncomingsService } from './incoming.service';
import { UpdateIncomingDto } from './update-income.dto';
import { Incoming } from 'src/entities/entities/Incoming';
import { IncomingFilters } from './incoming-filters.dto';
import { IncomeMetrics } from './income-metrics.dto';

@Controller('incomings')
export class IncomingsController {
  constructor(private readonly service: IncomingsService) {}

  @Post('/create')
  create(@Req() req: Request, @Body() dto: CreateIncomingDto) {
    return this.service.create(req.cookies.userId, dto);
  }

  @Get('/filters')
  findAllByUser(
    @Req() req: Request,
    @Query() filters?: IncomingFilters,
  ): Promise<Incoming[]> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return this.service.findAllByUser(req.cookies.userId, filters);
  }

  @Get('/metrics')
  getMettricsByUser(@Req() req: Request): Promise<IncomeMetrics> {
    const userId = req.cookies.userId;

    if (!userId) {
      throw new UnauthorizedException('No userId cookie — not authenticated');
    }
    console.log(req.cookies)
    return this.service.getMetricsByUser(userId);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.service.findOne(+id);
  // }

  @Patch('/update')
  update(@Query('id') id: number, @Body() dto: UpdateIncomingDto) {
    return this.service.update(+id, dto);
  }

  @Delete('/delete')
  remove(@Query('id') id: number) {
    return this.service.remove(+id);
  }
}
