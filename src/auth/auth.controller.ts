/**
 * Auth 控制器
 *
 * 功能说明：
 * - 提供完整的认证 HTTP 接口
 * - POST /api/auth/login-by-password - 密码登录
 * - POST /api/auth/login-by-code - 验证码登录
 * - POST /api/auth/register-by-password - 密码注册
 * - POST /api/auth/register-by-code - 验证码注册
 * - POST /api/auth/refresh - 刷新 Token
 * - POST /api/auth/logout - 登出
 *
 * 使用场景：
 * - 前端进行认证操作
 */
import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginByPasswordDto } from './dto/login-by-password.dto';
import { RegisterByPasswordDto } from './dto/register-by-password.dto';
import { RegisterByCodeDto } from './dto/register-by-code.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AccountDocument } from '../account/schemas/account.schema';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';

/** 自定义 Request 类型 */
interface AuthenticatedRequest extends Request {
  user: AccountDocument;
  tempTokenData?: {
    target: string;
    value: string;
    type: string;
  };
}

/**
 * Auth 控制器
 */
@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 密码登录
   *
   * @param loginByPasswordDto - 登录参数
   * @returns 登录结果
   */
  @Post('login-by-password')
  @ApiOperation({ summary: '密码登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  @ApiUnauthorizedResponse({ description: '账号或密码错误' })
  @ApiBadRequestResponse({ description: '参数校验失败' })
  @HttpCode(HttpStatus.OK)
  async loginByPassword(@Body() loginByPasswordDto: LoginByPasswordDto): Promise<any> {
    return this.authService.loginByPassword(loginByPasswordDto.accountKey, loginByPasswordDto.password);
  }

  /**
   * 验证码登录
   *
   * @param request - 请求对象（包含 tempTokenData）
   * @returns 登录结果
   */
  @Post('login-by-code')
  @ApiOperation({ summary: '验证码登录' })
  @ApiResponse({ status: 200, description: '登录成功' })
  @ApiUnauthorizedResponse({ description: '临时令牌无效或已过期' })
  @ApiBadRequestResponse({ description: '参数校验失败' })
  @HttpCode(HttpStatus.OK)
  async loginByCode(@Request() request: AuthenticatedRequest): Promise<any> {
    const tempTokenData = request.tempTokenData;
    if (!tempTokenData) {
      throw new BusinessException(ErrorCodes.ERR_UNAUTHORIZED, '临时令牌验证失败');
    }
    return this.authService.loginByCode(tempTokenData);
  }

  /**
   * 密码注册
   *
   * @param registerByPasswordDto - 注册参数
   * @returns 注册结果
   */
  @Post('register-by-password')
  @ApiOperation({ summary: '密码注册' })
  @ApiResponse({ status: 200, description: '注册成功' })
  @ApiBadRequestResponse({ description: '参数校验失败或账号已存在' })
  @HttpCode(HttpStatus.OK)
  async registerByPassword(@Body() registerByPasswordDto: RegisterByPasswordDto): Promise<any> {
    return this.authService.registerByPassword(
      registerByPasswordDto.accountKey,
      registerByPasswordDto.password,
      registerByPasswordDto.username,
      registerByPasswordDto.storeName,
    );
  }

  /**
   * 验证码注册
   *
   * @param request - 请求对象（包含 tempTokenData）
   * @param registerByCodeDto - 注册参数
   * @returns 注册结果
   */
  @Post('register-by-code')
  @ApiOperation({ summary: '验证码注册' })
  @ApiResponse({ status: 200, description: '注册成功' })
  @ApiUnauthorizedResponse({ description: '临时令牌无效或已过期' })
  @ApiBadRequestResponse({ description: '参数校验失败' })
  @HttpCode(HttpStatus.OK)
  async registerByCode(
    @Request() request: AuthenticatedRequest,
    @Body() registerByCodeDto: RegisterByCodeDto,
  ): Promise<any> {
    const tempTokenData = request.tempTokenData;
    if (!tempTokenData) {
      throw new BusinessException(ErrorCodes.ERR_UNAUTHORIZED, '临时令牌验证失败');
    }
    return this.authService.registerByCode(
      tempTokenData,
      registerByCodeDto.password,
      registerByCodeDto.username,
      registerByCodeDto.storeName,
    );
  }

  /**
   * 刷新 Token
   *
   * @param refreshTokenDto - 刷新令牌参数
   * @returns 新 token 对
   */
  @Post('refresh')
  @ApiOperation({ summary: '刷新访问令牌' })
  @ApiResponse({ status: 200, description: '刷新成功，返回新的 token 对' })
  @ApiUnauthorizedResponse({ description: 'refreshToken 无效或已过期' })
  @ApiBadRequestResponse({ description: '参数校验失败' })
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto): Promise<any> {
    return this.authService.refresh(refreshTokenDto.refreshToken);
  }

  /**
   * 登出
   *
   * @param request - 请求对象
   * @returns 登出结果
   */
  @Post('logout')
  @ApiBearerAuth()
  @ApiOperation({ summary: '登出' })
  @ApiResponse({ status: 200, description: '登出成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  async logout(@Request() request: AuthenticatedRequest): Promise<{ message: string }> {
    // TODO: 如果使用 Token 黑名单，在这里将 Token 加入黑名单
    return { message: '登出成功' };
  }
}
