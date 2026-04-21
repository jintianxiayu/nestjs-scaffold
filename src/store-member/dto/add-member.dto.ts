/**
 * 添加店铺成员 DTO
 *
 * 功能说明：
 * - 定义添加成员请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { StoreMemberRole } from '../schemas/store-member.schema';

/**
 * 添加成员请求
 */
export class AddMemberDto {
  /** 被添加账号（手机号/邮箱/用户名） */
  @ApiProperty({ description: '被添加账号，支持手机号/邮箱/用户名' })
  @IsString()
  @IsNotEmpty({ message: 'accountKey 不能为空' })
  accountKey!: string;

  /** 角色 */
  @ApiProperty({ enum: ['ADMIN', 'STAFF'], description: '成员角色' })
  @IsEnum([StoreMemberRole.ADMIN, StoreMemberRole.STAFF], {
    message: 'role 必须是 admin 或 staff',
  })
  @IsNotEmpty({ message: 'role 不能为空' })
  role!: StoreMemberRole.ADMIN | StoreMemberRole.STAFF;
}
