/**
 * Store 控制器
 *
 * 功能说明：
 * - 提供店铺管理 HTTP 接口
 * - POST /api/stores/switch - 切换当前店铺
 *
 * 认证说明：
 * - 所有接口需要 JWT 认证
 *
 * 使用场景：
 * - 前端切换当前店铺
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
import { StoreService } from './store.service';
import { SwitchStoreDto } from './dto/switch-store.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AccountDocument } from '../account/schemas/account.schema';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';

/** 自定义 Request 类型 */
interface AuthenticatedRequest extends Request {
  user: AccountDocument;
}

/**
 * Store 控制器
 */
@ApiTags('Store')
@Controller('api/stores')
@UseGuards(JwtAuthGuard)
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Post('switch')
  @ApiBearerAuth()
  @ApiOperation({ summary: '切换当前店铺' })
  @ApiResponse({ status: 200, description: '切换成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '店铺不存在或无权限' })
  @HttpCode(HttpStatus.OK)
  async switchStore(
    @Request() request: AuthenticatedRequest,
    @Body() switchStoreDto: SwitchStoreDto,
  ): Promise<{ message: string; currentStore: { id: string; name: string } }> {
    const store = await this.storeService.findById(switchStoreDto.storeId);
    if (!store) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '店铺不存在');
    }

    // TODO: 实现切换逻辑，可能需要存储到 Redis 或用户会话
    return {
      message: '切换成功',
      currentStore: { id: store._id.toString(), name: store.name },
    };
  }
}
