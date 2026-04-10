/**
 * @file user.dto.ts
 * @description 用户相关DTO定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

/**
 * 用户登录DTO
 * @description 定义用户登录请求参数
 */
export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: '用户名不能为空' })
  @MinLength(2, { message: '用户名至少2个字符' })
  @MaxLength(50, { message: '用户名最多50个字符' })
  username: string;
}

/**
 * 用户信息DTO
 * @description 定义用户信息响应结构
 */
export class UserDto {
  id: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 登录响应DTO
 * @description 定义登录成功后的响应结构
 */
export class LoginResponseDto {
  user: UserDto;
  token: string;
}
