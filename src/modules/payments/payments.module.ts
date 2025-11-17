import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PaymentsEntity } from './entities/payments.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentsEntity])],
  controllers: [],
  providers: [],
  exports: [],
})
export class PaymentsModule {}
