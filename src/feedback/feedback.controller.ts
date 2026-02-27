import { Controller, Post, Get, Delete, Body, Query } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { Feedback } from 'src/entities/entities/Feedback';

@Controller('feedback')
export class FeedbackController {
  constructor(private readonly service: FeedbackService) {}

  @Post()
  async create(@Body() data: Partial<Feedback>): Promise<Feedback> {
    return this.service.create(data);
  }

  @Get()
  async getAll(): Promise<Feedback[]> {
    return this.service.getAll();
  }

  @Delete('/delete')
  async delete(@Query('id') id: string) {
    return this.service.deleteById(Number(id));
  }
}
