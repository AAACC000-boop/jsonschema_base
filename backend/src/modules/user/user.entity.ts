/**
 * @file user.entity.ts
 * @description 用户实体定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { FormTemplateEntity } from '../form-template/form-template.entity';
import { FormRecordEntity } from '../form-record/form-record.entity';

/**
 * 用户实体
 * @description 定义用户数据表结构
 */
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => FormTemplateEntity, (template) => template.creator)
  templates: FormTemplateEntity[];

  @OneToMany(() => FormRecordEntity, (record) => record.user)
  records: FormRecordEntity[];
}
