/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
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
import { CreateInvestingDto } from './create-investment.dto';
import { InvestingsService } from './investing.service';
import { UpdateInvestingDto } from './update-investment.dto';
import { InvestingFilters } from './investing-filter.dto';

@Controller('investings')
export class InvestingsController {
  constructor(private readonly service: InvestingsService) {}

  @Post('/create')
  create(@Req() req: Request, @Body() dto: CreateInvestingDto) {
    return this.service.create(req.cookies.userId, dto);
  }

  @Get('/filters')
  findAllByUser(@Req() req: Request, @Query() filters: InvestingFilters) {
    return this.service.findAllByUser(req.cookies.userId, filters);
  }

  //   @Get(':id')
  //   findOne(@Param('id') id: string) {
  //     return this.service.findOne(+id);
  //   }

  @Patch('/update')
  update(@Query('id') id: number, @Body() dto: UpdateInvestingDto) {
    return this.service.update(+id, dto);
  }

  @Get('/metrics')
  getMetricsByUserId(@Req() req: Request) {
    const userId = req.cookies.userId;
    if (!userId) {
      throw new UnauthorizedException('No userId cookie — not authenticated');
    }
    return this.service.getMetricsByUserId(req.cookies.userId);
  }

  @Delete('/delete')
  remove(@Query('id') id: number) {
    return this.service.remove(+id);
  }
}
