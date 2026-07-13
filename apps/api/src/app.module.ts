import { Module } from '@nestjs/common';

import { AuthenticationModule } from './authentication/authentication.module';
import { HealthController } from './health.controller';

@Module({
  imports: [AuthenticationModule],
  controllers: [HealthController],
})
export class AppModule {}
