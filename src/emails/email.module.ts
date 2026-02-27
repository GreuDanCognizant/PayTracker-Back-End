import { Module } from '@nestjs/common';
import { EmailService } from './emails.service';
import { EmailController } from './emails.controller';

@Module({
  controllers: [EmailController],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
