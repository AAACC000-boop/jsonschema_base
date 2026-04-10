/**
 * @file form-record.entity.ts
 * @description 表单记录实体定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserEntity } from '../user/user.entity';
import { FormTemplateEntity } from '../form-template/form-template.entity';

/**
 * 表单记录实体
 * @description 定义表单记录数据表结构
 */
@Entity('form_records')
export class FormRecordEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'template_id' })
  templateId: string;

  @ManyToOne(() => FormTemplateEntity, (template) => template.records)
  @JoinColumn({ name: 'template_id' })
  template: FormTemplateEntity;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => UserEntity, (user) => user.records)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'simple-json' })
  data: Record<string, any>;

  @Column({ name: 'schema_version' })
  schemaVersion: number;

  @Column({ name: 'schema_snapshot', type: 'simple-json' })
  schemaSnapshot: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
