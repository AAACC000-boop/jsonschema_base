/**
 * @file schema-validation.module.ts
 * @description Schema验证模块定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Module } from '@nestjs/common';
import { SchemaValidationService } from './schema-validation.service';

/**
 * Schema验证模块
 * @description 提供Schema验证服务
 */
@Module({
  providers: [SchemaValidationService],
  exports: [SchemaValidationService],
})
export class SchemaValidationModule {}
