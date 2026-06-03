import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  PrismaHealthIndicator,
} from '@nestjs/terminus';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prisma: PrismaHealthIndicator,
    private readonly prismaService: PrismaService,
  ) {}

  // Liveness probe - indicates if the application is running
  @Get('live')
  @HttpCode(HttpStatus.OK)
  liveness() {
    return { status: 'OK', timestamp: new Date().toISOString() };
  }

  // Readiness probe - indicates if the application is ready to serve requests
  @Get('ready')
  @HttpCode(HttpStatus.OK)
  @HealthCheck()
  readiness() {
    return this.health.check([
      async () => this.prisma.pingCheck('database', this.prismaService),
    ]);
  }
}
