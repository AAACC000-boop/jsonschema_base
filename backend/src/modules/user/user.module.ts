/**
 * @file user.module.ts
 * @description 用户模块定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';

/**
 * 用户模块
 * @description 整合用户相关的控制器、服务和实体
 */
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
