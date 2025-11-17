import path from 'path';

import { Controller, Get } from '@nestjs/common';
import {
  DiskHealthIndicator,
  HealthCheck,
  HealthCheckService,
  HttpHealthIndicator,
  MemoryHealthIndicator,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

import { LoggingService, Logger } from '@base/logging';
import { ApiOperation } from '@base/swagger';

import { SkipAuth } from '@modules/auth';

@SkipAuth()
@Controller()
export class HealthController {
  private logger: Logger = this.loggingService.getLogger(HealthController.name);

  constructor(
    private loggingService: LoggingService,
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
    private database: TypeOrmHealthIndicator,
    private disk: DiskHealthIndicator,
    private memory: MemoryHealthIndicator,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check', tags: ['Actuator'] })
  @HealthCheck()
  async checkHealth() {
    return this.health
      .check([
        async () => this.http.pingCheck('internet', 'https://google.com'),
        async () => this.database.pingCheck('database', { timeout: 500 }),
        async () =>
          this.disk.checkStorage('storage', {
            thresholdPercent: 0.9,
            path: path.resolve('.'),
          }),
        async () => this.memory.checkHeap('memory', 150 * 1024 * 1024),
      ])
      .catch((e) => {
        this.logger.error(e.message);
        this.logger.warn(e.response?.error);
        return e.response;
      });
  }
}
