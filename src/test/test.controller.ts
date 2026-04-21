/**
 * 测试控制器
 *
 * 功能说明：
 * - 提供测试接口验证各个模块的功能
 * - 测试响应封装、异常处理、DTO 验证等功能
 *
 * 使用场景：
 * - 开发阶段验证各个模块是否正常工作
 * - 集成测试使用
 */
import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus, OnModuleInit } from '@nestjs/common';
import { IsString, IsInt, IsEmail, MinLength } from 'class-validator';
import { LoggerFactory } from '../common/logger/logger.factory';
import { BusinessException } from '../common/exception/business.exception';
import { ErrorCodes } from '../common/exception/error-codes';
import { NoRequestLog } from '../common/request-log/request-log.decorator';
import * as winston from 'winston';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsInt()
  age!: number;

  @IsEmail()
  email!: string;
}

@Controller('test')
export class TestController implements OnModuleInit {
  private logger!: winston.Logger;

  /**
   * 模块初始化后获取 logger 实例
   * 这样可以确保 LoggerFactory 已经初始化
   */
  onModuleInit(): void {
    this.logger = LoggerFactory.getLogger('TestController');
  }

  /**
   * 测试响应封装 - 对象
   */
  @Get('response/object')
  getObject() {
    this.logger.info('Testing object response');
    return { id: 1, name: 'test' };
  }

  /**
   * 测试响应封装 - 数组
   */
  @Get('response/array')
  getArray() {
    this.logger.info('Testing array response');
    return [1, 2, 3];
  }

  /**
   * 测试响应封装 - null
   */
  @Get('response/null')
  getNull() {
    this.logger.info('Testing null response');
    return null;
  }

  /**
   * 测试 BusinessException
   */
  @Get('exception/business')
  throwBusinessException() {
    throw new BusinessException(40401, '用户不存在');
  }

  /**
   * 测试 HttpException (400)
   */
  @Get('exception/validation')
  throwValidationException() {
    throw new BusinessException(ErrorCodes.ERR_VALIDATION_FAILED, '参数校验失败');
  }

  /**
   * 测试 DTO 验证 - 正常情况
   */
  @Post('dto/valid')
  @HttpCode(HttpStatus.OK)
  createUserValid(@Body() dto: CreateUserDto) {
    this.logger.info(`Creating user: ${JSON.stringify(dto)}`);
    return dto;
  }

  /**
   * 测试日志 - 默认 logger
   */
  @Get('log/default')
  testDefaultLogger() {
    const logger = LoggerFactory.getLogger();
    logger.info('This is default logger');
    return { success: true };
  }

  /**
   * 测试日志 - 命名 logger
   */
  @Get('log/audit')
  testAuditLogger() {
    const auditLogger = LoggerFactory.getLogger('audit');
    auditLogger.debug('This is audit logger debug');
    auditLogger.info('This is audit logger info');
    return { success: true };
  }

  /**
   * 测试 @NoRequestLog 装饰器 - 不应记录请求日志
   */
  @NoRequestLog()
  @Get('no-log')
  testNoRequestLog() {
    return { skipped: true };
  }

  /**
   * 测试请求日志 - 带 query 参数
   */
  @Get('log/with-query')
  testLogWithQuery(@Query('name') name: string, @Query('age') age: string) {
    return { name, age: Number(age) };
  }
}
