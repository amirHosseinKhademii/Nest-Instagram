import { Controller, Get, UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('monitoring')
@Controller('monitoring')
@UseGuards(ThrottlerGuard)
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('database-stats')
  @ApiOperation({ summary: 'Get database statistics' })
  @ApiResponse({ status: 200, description: 'Database statistics retrieved successfully' })
  async getDatabaseStats() {
    return this.monitoringService.getDatabaseStats();
  }

  @Get('slow-queries')
  @ApiOperation({ summary: 'Get slow queries from pg_stat_statements' })
  @ApiResponse({ status: 200, description: 'Slow queries retrieved successfully' })
  async getSlowQueries() {
    return this.monitoringService.getSlowQueries();
  }

  @Get('index-usage')
  @ApiOperation({ summary: 'Get index usage statistics' })
  @ApiResponse({ status: 200, description: 'Index usage statistics retrieved successfully' })
  async getIndexUsage() {
    return this.monitoringService.getIndexUsage();
  }

  @Get('table-sizes')
  @ApiOperation({ summary: 'Get table sizes' })
  @ApiResponse({ status: 200, description: 'Table sizes retrieved successfully' })
  async getTableSizes() {
    return this.monitoringService.getTableSizes();
  }

  @Get('health')
  @ApiOperation({ summary: 'Get database health status' })
  @ApiResponse({ status: 200, description: 'Database health status retrieved successfully' })
  async getHealth() {
    return this.monitoringService.getHealth();
  }
}