/**
 * @file app.module.ts
 * @description 应用程序根模块，负责整合所有子模块和配置
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './modules/user/user.module';
import { FormTemplateModule } from './modules/form-template/form-template.module';
import { FormRecordModule } from './modules/form-record/form-record.module';

/**
 * 应用程序根模块
 * @description 整合所有功能模块、数据库配置和全局配置
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'form-builder.db',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: false,
    }),
    UserModule,
    FormTemplateModule,
    FormRecordModule,
  ],
})
export class AppModule {}
