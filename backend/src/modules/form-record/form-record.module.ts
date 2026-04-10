/**
 * @file form-record.module.ts
 * @description 表单记录模块定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormRecordEntity } from './form-record.entity';
import { FormTemplateEntity } from '../form-template/form-template.entity';
import { FormRecordService } from './form-record.service';
import { FormRecordController } from './form-record.controller';
import { SchemaValidationModule } from '../schema-validation/schema-validation.module';

/**
 * 表单记录模块
 * @description 整合表单记录相关的控制器、服务和实体
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([FormRecordEntity, FormTemplateEntity]),
    SchemaValidationModule,
  ],
  controllers: [FormRecordController],
  providers: [FormRecordService],
  exports: [FormRecordService],
})
export class FormRecordModule {}
