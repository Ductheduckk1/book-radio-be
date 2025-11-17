import { Module } from '@nestjs/common';

import { OtpService } from '@base/otp/otp.service';

import { ConfigModule } from '@config';

@Module({
  imports: [ConfigModule],
  providers: [OtpService],
  exports: [OtpService],
})
export class OtpModule {}
