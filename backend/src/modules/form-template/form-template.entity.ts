/**
 * @file form-template.entity.ts
 * @description 表单模板实体定义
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
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { UserEntity } from '../user/user.entity';
import { FormRecordEntity } from '../form-record/form-record.entity';
import { FormSchema } from '../../common/types/schema-field.types';

/**
 * 表单模板实体
 * @description 定义表单模板数据表结构
 */
@Entity('form_templates')
export class FormTemplateEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => UserEntity, (user) => user.templates)
  @JoinColumn({ name: 'user_id' })
  creator: UserEntity;

  @Column({ type: 'simple-json' })
  schema: FormSchema;

  @Column({ name: 'schema_version', default: 1 })
  schemaVersion: number;

  @Column({ default: '' })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => FormRecordEntity, (record) => record.template)
  records: FormRecordEntity[];
}
