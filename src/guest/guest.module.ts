import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Investing } from 'src/entities/entities/Investing';
import { User } from 'src/entities/entities/User';
import { Incoming } from 'src/entities/entities/Incoming';
import { Payment } from 'src/entities/entities/Payments';
import { GuestService } from './guest.service';
import { GuestController } from './guest.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Investing, User, Investing, Payment, Incoming]),
  ],
  controllers: [GuestController],
  providers: [GuestService],
})
export class GuestModule {}
