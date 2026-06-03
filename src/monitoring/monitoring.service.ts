import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MonitoringService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    // Ensure the pg_stat_statements extension is enabled
    try {
      await this.prisma.$executeRaw`
        CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
      `;
      console.log('✓ pg_stat_statements extension enabled');
    } catch (error) {
      console.warn('Could not enable pg_stat_statements extension:', error.message);
    }
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }

  async getDatabaseStats() {
    try {
      // Get database version and connection info
      const version = await this.prisma.$queryRaw<Array<{ version: string }>>`SELECT version();`;

      // Get connection count
      const connections = await this.prisma.$queryRaw<Array<{ total_connections: string }>>`
        SELECT count(*) as total_connections
        FROM pg_stat_activity
        WHERE state = 'active';
      `;

      // Get database size
      const dbSize = await this.prisma.$queryRaw<Array<{ size: string }>>`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size;
      `;

      return {
        version: version[0]?.version,
        activeConnections: Number(connections[0]?.total_connections || 0),
        databaseSize: dbSize[0]?.size,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to get database stats: ${error.message}`);
    }
  }

  async getSlowQueries() {
    try {
      // Check if pg_stat_statements is available
      const extensionExists = await this.prisma.$queryRaw<Array<{ exists: boolean }>>`
        SELECT EXISTS (
          SELECT 1 FROM pg_extension WHERE extname = 'pg_stat_statements'
        ) as exists;
      `;

      if (!extensionExists[0]?.exists) {
        return {
          message: 'pg_stat_statements extension is not enabled',
          queries: [],
        };
      }

      // Get top 10 slowest queries by mean time
      const slowQueries = await this.prisma.$queryRaw<any[]>`
        SELECT
          query,
          calls,
          total_time,
          mean_time,
          rows,
          100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
        FROM pg_stat_statements
        ORDER BY mean_time DESC
        LIMIT 10;
      `;

      return {
        queries: slowQueries.map((q: any) => ({
          query: q.query.substring(0, 200) + (q.query.length > 200 ? '...' : ''), // Truncate long queries
          calls: Number(q.calls),
          totalTimeMs: Number(q.total_time),
          meanTimeMs: Number(q.mean_time),
          rows: Number(q.rows),
          cacheHitPercent: Number(q.hit_percent) || 0,
        })),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to get slow queries: ${error.message}`);
    }
  }

  async getIndexUsage() {
    try {
      const indexUsage = await this.prisma.$queryRaw<any[]>`
        SELECT
          schemaname,
          tablename,
          indexname,
          idx_tup_read,
          idx_tup_fetch,
          pg_size_pretty(pg_relation_size(indexrelid)) as index_size
        FROM pg_stat_user_indexes
        ORDER BY idx_tup_read DESC;
      `;

      return {
        indexes: indexUsage.map((idx: any) => ({
          schema: idx.schemaname,
          table: idx.tablename,
          indexName: idx.indexname,
          tuplesRead: Number(idx.idx_tup_read),
          tuplesFetched: Number(idx.idx_tup_fetch),
          indexSize: idx.index_size,
        })),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to get index usage: ${error.message}`);
    }
  }

  async getTableSizes() {
    try {
      const tableSizes = await this.prisma.$queryRaw<any[]>`
        SELECT
          schemaname,
          tablename,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as total_size,
          pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) as table_size,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) as index_size
        FROM pg_tables
        WHERE schemaname = 'public'
        ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
      `;

      return {
        tables: tableSizes.map((tbl: any) => ({
          schema: tbl.schemaname,
          tableName: tbl.tablename,
          totalSize: tbl.total_size,
          tableSize: tbl.table_size,
          indexSize: tbl.index_size,
        })),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(`Failed to get table sizes: ${error.message}`);
    }
  }

  async getHealth() {
    try {
      // Simple health check - can we query the database?
      await this.prisma.$queryRaw`SELECT 1`;

      // Get uptime if available
      let uptime: number | null = null;
      try {
        const result = await this.prisma.$queryRaw<Array<{ pg_postmaster_start_time: Date }>>`SELECT pg_postmaster_start_time();`;
        if (result[0]?.pg_postmaster_start_time) {
          const startTime = result[0].pg_postmaster_start_time;
          uptime = Math.floor((Date.now() - startTime.getTime()) / 1000); // seconds
        }
      } catch (e) {
        // Ignore if we can't get uptime
      }

      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptimeSeconds: uptime,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }
}