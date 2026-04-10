/**
 * @file user.controller.ts
 * @description 用户控制器实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Controller, Post, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { LoginDto } from './user.dto';
import { ResponseUtil } from '../../common/utils/response.util';

/**
 * 用户控制器
 * @description 处理用户相关的HTTP请求
 */
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * 用户登录
   * @description 处理用户登录请求
   * @param loginDto - 登录参数
   * @returns Promise<any> - 登录响应
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const result = await this.userService.login(loginDto);
    return ResponseUtil.success(result, '登录成功');
  }
}
