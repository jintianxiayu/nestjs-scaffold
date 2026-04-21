/**
 * 应用入口文件
 *
 * 功能说明：
 * - 创建 NestJS 应用实例
 * - 配置全局管道、拦截器和异常过滤器
 * - 启动 HTTP 服务器
 *
 * 使用场景：
 * - 应用启动入口
 * - 配置全局中间件
 */
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createValidationPipe } from './common/validation/validation.pipe';
import { AllExceptionsFilter } from './common/exception/all-exceptions.filter';
import { ResponseInterceptor } from './common/response/response.interceptor';
import { LoggerFactory } from './common/logger/logger.factory';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // 启用日志记录
    logger: ['error', 'warn', 'log', 'debug'],
  });

  // 获取端口配置，默认 3000
  const port = process.env.PORT || 3006;

  // 全局注册验证管道
  app.useGlobalPipes(createValidationPipe());

  // 全局注册响应拦截器
  app.useGlobalInterceptors(new ResponseInterceptor());

  // 全局注册异常过滤器
  app.useGlobalFilters(new AllExceptionsFilter());

  // 配置 Swagger API 文档
  const swaggerOptions = new DocumentBuilder()
    .setTitle('NestJS Scaffold API')
    .setDescription('API 文档，包含认证、账号、店铺、验证码等功能模块')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerOptions);
  SwaggerModule.setup('api/docs', app, swaggerDocument);

  await app.listen(port);

  // LoggerFactory 在模块初始化后才可用，所以在 listen 之后调用
  const logger = LoggerFactory.getLogger('bootstrap');
  logger.info(`Application starting on port ${port}`);
  logger.info(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
