import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module.js';
import { AppDataSource } from './database/typeorm.config.js';
import { PaymentsModule } from './payments/payment.module.js';
import { IncomingsModule } from './incomes/incoming.module.js';
import { InvestingsModule } from './investing/investing.module.js';
import { EmailModule } from './emails/email.module.js';
import { FeedbackModule } from './feedback/feedback.module.js';
import { GuestModule } from './guest/guest.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot(AppDataSource.options),
    UsersModule,
    PaymentsModule,
    IncomingsModule,
    InvestingsModule,
    EmailModule,
    FeedbackModule,
    GuestModule,
  ],
})
export class AppModule {}
