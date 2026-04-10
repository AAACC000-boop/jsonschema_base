/**
 * @file form-template.module.ts
 * @description 表单模板模块定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormTemplateEntity } from './form-template.entity';
import { FormRecordEntity } from '../form-record/form-record.entity';
import { FormTemplateService } from './form-template.service';
import { FormTemplateController } from './form-template.controller';
import { SchemaValidationModule } from '../schema-validation/schema-validation.module';

/**
 * 表单模板模块
 * @description 整合表单模板相关的控制器、服务和实体
 */
@Module({
  imports: [TypeOrmModule.forFeature([FormTemplateEntity, FormRecordEntity]), SchemaValidationModule],
  controllers: [FormTemplateController],
  providers: [FormTemplateService],
  exports: [FormTemplateService],
})
export class FormTemplateModule {}
