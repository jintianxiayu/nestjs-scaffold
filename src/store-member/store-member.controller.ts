/**
 * StoreMember 控制器
 *
 * 功能说明：
 * - 提供店铺成员管理 HTTP 接口
 * - POST /api/store-members - 添加成员
 * - DELETE /api/store-members/:id - 移除成员
 * - GET /api/store-members - 获取成员列表
 *
 * 认证说明：
 * - 所有接口需要 JWT 认证
 * - 添加/移除成员需要相应权限
 *
 * 使用场景：
 * - 前端管理店铺成员
 */
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { StoreMemberService } from './store-member.service';
import { AddMemberDto } from './dto/add-member.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountDocument } from '../account/schemas/account.schema';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';

/** 自定义 Request 类型 */
interface AuthenticatedRequest {
  user: AccountDocument;
  body: Record<string, any>;
  query: Record<string, any>;
}

/** 成员信息响应 */
interface MemberResponse {
  accountId: string;
  role: string;
  account?: {
    username?: string;
    phone?: string;
  };
}

/**
 * StoreMember 控制器
 */
@ApiTags('StoreMember')
@Controller('api/store-members')
@UseGuards(JwtAuthGuard)
export class StoreMemberController {
  constructor(private readonly storeMemberService: StoreMemberService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: '添加店铺成员' })
  @ApiResponse({ status: 200, description: '添加成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '参数校验失败或无权限' })
  @ApiNotFoundResponse({ description: '店铺不存在' })
  @HttpCode(HttpStatus.OK)
  async addMember(
    @Request() request: AuthenticatedRequest,
    @Body() addMemberDto: AddMemberDto,
  ): Promise<{ message: string; memberId: string; role: string }> {
    const accountId = request.user._id.toString();
    const storeId = request.body.storeId || request.query.storeId;

    if (!storeId) {
      throw new BusinessException(ErrorCodes.ERR_VALIDATION_FAILED, 'storeId 不能为空');
    }

    const result = await this.storeMemberService.addMember(
      storeId,
      addMemberDto.accountKey,
      addMemberDto.role,
      accountId,
    );

    return {
      message: '添加成功',
      memberId: result.memberId,
      role: result.role,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '移除店铺成员' })
  @ApiResponse({ status: 200, description: '移除成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiNotFoundResponse({ description: '成员不存在' })
  @HttpCode(HttpStatus.OK)
  async removeMember(
    @Request() request: AuthenticatedRequest,
    @Param('id') memberId: string,
  ): Promise<{ message: string }> {
    const accountId = request.user._id.toString();
    await this.storeMemberService.removeMember(memberId, accountId);
    return { message: '移除成功' };
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取店铺成员列表' })
  @ApiResponse({ status: 200, description: '返回成员列表' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  async getMembers(@Request() request: AuthenticatedRequest): Promise<{ data: MemberResponse[] }> {
    const accountId = request.user._id.toString();
    const storeId = request.query.storeId;

    if (!storeId) {
      throw new BusinessException(ErrorCodes.ERR_VALIDATION_FAILED, 'storeId 不能为空');
    }

    const role = await this.storeMemberService.getMemberRole(accountId, storeId);
    if (!role) {
      throw new BusinessException(ErrorCodes.ERR_STORE_NO_ACCESS, '无权限访问该店铺');
    }

    const members = await this.storeMemberService.getMembers(storeId);
    return {
      data: members.map((m) => ({
        accountId: m.accountId.toString(),
        role: m.role,
        account: m.accountId as any,
      })),
    };
  }
}
