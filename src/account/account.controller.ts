/**
 * Account 控制器
 *
 * 功能说明：
 * - 提供账号管理 HTTP 接口
 * - GET /api/accounts/me - 获取当前账号信息
 * - POST /api/accounts/bind - 绑定手机号/邮箱（需 tempToken）
 * - POST /api/accounts/unbind - 解绑手机号/邮箱（需 tempToken）
 *
 * 认证说明：
 * - 所有接口需要 JWT 认证
 * - 绑定/解绑接口需要额外的 TempToken 验证
 *
 * 使用场景：
 * - 前端获取当前用户信息
 * - 前端绑定/解绑手机号或邮箱
 */
import { Controller, Get, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { AccountService } from './account.service';
import { BindDto } from './dto/bind.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TempTokenGuard } from '../auth/guards/temp-token.guard';
import { AccountDocument } from './schemas/account.schema';

/** 当前账号信息响应 */
interface AccountInfoResponse {
  id: string;
  username?: string;
  phone?: string;
  email?: string;
  phoneVerified: boolean;
  emailVerified: boolean;
}

/** 自定义 Request 类型 */
interface AuthenticatedRequest extends Request {
  user: AccountDocument;
}

/**
 * Account 控制器
 */
@ApiTags('Account')
@Controller('api/accounts')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  /**
   * 获取当前账号信息
   *
   * @param request - 请求对象（包含当前用户）
   * @returns 账号信息
   */
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前账号信息' })
  @ApiResponse({ status: 200, description: '返回账号信息' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  async getCurrentAccount(@Request() request: AuthenticatedRequest): Promise<AccountInfoResponse> {
    const account = request.user;
    return {
      id: account._id.toString(),
      username: account.username,
      phone: account.phone,
      email: account.email,
      phoneVerified: account.phoneVerified ?? false,
      emailVerified: account.emailVerified ?? false,
    };
  }

  /**
   * 绑定手机号或邮箱
   *
   * @param request - 请求对象
   * @param bindDto - 绑定请求参数
   */
  @Post('bind')
  @ApiBearerAuth()
  @ApiOperation({ summary: '绑定手机号或邮箱' })
  @ApiResponse({ status: 200, description: '绑定成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '参数校验失败或目标已被绑定' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(TempTokenGuard)
  async bind(@Request() request: AuthenticatedRequest, @Body() bindDto: BindDto): Promise<{ message: string }> {
    const accountId = request.user._id.toString();

    if (bindDto.target === 'phone') {
      await this.accountService.bindPhone(accountId, bindDto.value);
    } else {
      await this.accountService.bindEmail(accountId, bindDto.value);
    }

    return { message: '绑定成功' };
  }

  /**
   * 解绑手机号或邮箱
   *
   * @param request - 请求对象
   * @param bindDto - 解绑请求参数
   */
  @Post('unbind')
  @ApiBearerAuth()
  @ApiOperation({ summary: '解绑手机号或邮箱' })
  @ApiResponse({ status: 200, description: '解绑成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '参数校验失败或目标未绑定' })
  @HttpCode(HttpStatus.OK)
  @UseGuards(TempTokenGuard)
  async unbind(@Request() request: AuthenticatedRequest, @Body() bindDto: BindDto): Promise<{ message: string }> {
    const accountId = request.user._id.toString();

    if (bindDto.target === 'phone') {
      await this.accountService.unbindPhone(accountId);
    } else {
      await this.accountService.unbindEmail(accountId);
    }

    return { message: '解绑成功' };
  }
}
