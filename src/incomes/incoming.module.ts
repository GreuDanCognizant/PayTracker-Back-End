import { TypeOrmModule } from '@nestjs/typeorm';
import { Incoming } from 'src/entities/entities/Incoming';
import { IncomingsController } from './incoming.controller';
import { IncomingsService } from './incoming.service';
import { Module } from '@nestjs/common';
import { User } from 'src/entities/entities/User';

@Module({
  imports: [TypeOrmModule.forFeature([Incoming, User])],
  controllers: [IncomingsController],
  providers: [IncomingsService],
})
export class IncomingsModule {}
