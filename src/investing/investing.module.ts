import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Investing } from 'src/entities/entities/Investing';
import { InvestingsController } from './investing.controller';
import { InvestingsService } from './investing.service';
import { User } from 'src/entities/entities/User';

@Module({
  imports: [TypeOrmModule.forFeature([Investing, User])],
  controllers: [InvestingsController],
  providers: [InvestingsService],
})
export class InvestingsModule {}
