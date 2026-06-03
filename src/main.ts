import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable shutdown hooks for graceful termination
  app.enableShutdownHooks()

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Swagger documentation setup
  const config = new DocumentBuilder()
    .setTitle('Instagram Clone API')
    .setDescription('API for Instagram clone application')
    .setVersion('1.0')
    .addTag('posts')
    .addTag('auth')
    .addTag('users')
    .addTag('comments')
    .addTag('likes')
    .addTag('followers')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Global rate limiting
  // app.useGlobalGuards(new ThrottlerGuard({ ttl: 60, limit: 10 }));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
