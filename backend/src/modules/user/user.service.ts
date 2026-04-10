/**
 * @file user.service.ts
 * @description 用户服务实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { UserEntity } from './user.entity';
import { LoginDto, UserDto, LoginResponseDto } from './user.dto';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 用户服务
 * @description 处理用户相关的业务逻辑
 */
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  /**
   * 用户登录
   * @description 根据用户名登录，如果用户不存在则自动创建
   * @param loginDto - 登录参数
   * @returns Promise<LoginResponseDto> - 登录响应
   */
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    let user = await this.userRepository.findOne({
      where: { username: loginDto.username },
    });

    if (!user) {
      user = this.userRepository.create({
        id: uuidv4(),
        username: loginDto.username,
      });
      await this.userRepository.save(user);
    }

    const token = Buffer.from(`${user.id}:${user.username}`).toString('base64');

    return {
      user: this.toUserDto(user),
      token,
    };
  }

  /**
   * 根据ID获取用户
   * @description 通过用户ID查询用户信息
   * @param id - 用户ID
   * @returns Promise<UserEntity> - 用户实体
   * @throws BusinessException - 用户不存在时抛出异常
   */
  async findById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new BusinessException(ErrorCode.USER_NOT_FOUND);
    }
    return user;
  }

  /**
   * 根据用户名获取用户
   * @description 通过用户名查询用户信息
   * @param username - 用户名
   * @returns Promise<UserEntity | null> - 用户实体或null
   */
  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { username } });
  }

  /**
   * 转换为UserDto
   * @description 将用户实体转换为DTO
   * @param entity - 用户实体
   * @returns UserDto - 用户DTO
   */
  private toUserDto(entity: UserEntity): UserDto {
    return {
      id: entity.id,
      username: entity.username,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
