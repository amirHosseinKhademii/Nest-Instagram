import { registerAs } from '@nestjs/config';

export const appConfiguration = registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
}));

export const databaseConfiguration = registerAs('database', () => ({
  url: process.env.DATABASE_URL ?? '',
}));

export const redisConfiguration = registerAs('redis', () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
}));
