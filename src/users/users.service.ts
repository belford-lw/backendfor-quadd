import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import * as argon2 from 'argon2';

import {
  Role,
  UserStatus,
} from '@prisma/client';



import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { UsersRepository } from './repositories/users.repository';
import { ChangeStatusDto } from './dto/change-status.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(
    dto: CreateUserDto,
    currentUser: AuthUser,
  ) {
    const exists =
      await this.usersRepository.findByUsername(
        dto.username,
      );

    if (exists) {
      throw new BadRequestException(
        'Username already exists',
      );
    }

    if (
      currentUser.role === Role.ADMIN &&
      dto.role !== Role.MANAGER
    ) {
      throw new ForbiddenException(
        'Admin faqat manager yaratishi mumkin',
      );
    }

    if (
      currentUser.role === Role.MANAGER &&
      dto.role !== Role.WAITER
    ) {
      throw new ForbiddenException(
        'Manager faqat waiter yaratishi mumkin',
      );
    }

    if (
      currentUser.role === Role.WAITER
    ) {
      throw new ForbiddenException(
        'Permission denied',
      );
    }

    const passwordHash =
      await argon2.hash(dto.password);

    return this.usersRepository.create({
      fullName: dto.fullName,
      username: dto.username,
      passwordHash,
      role: dto.role,
      status: UserStatus.ACTIVE,

      createdBy: {
        connect: {
          id: currentUser.id,
        },
      },
    });
  }

  async findAll(
    query: QueryUserDto,
    currentUser: AuthUser,
  ) {
    if (
      currentUser.role === Role.ADMIN
    ) {
      return this.usersRepository.findMany(
        query,
      );
    }

    return this.usersRepository.findMany(
      query,
      currentUser.id,
    );
  }

  async findOne(
    id: string,
    currentUser: AuthUser,
  ) {
    const user =
      await this.usersRepository.findById(
        id,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    if (
      currentUser.role === Role.ADMIN
    ) {
      return user;
    }

    if (
      user.createdById !==
      currentUser.id
    ) {
      throw new ForbiddenException(
        'Access denied',
      );
    }

    return user;
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    currentUser: AuthUser,
  ) {
    const user =
      await this.usersRepository.findById(
        id,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    if (
      currentUser.role === Role.MANAGER &&
      user.createdById !==
        currentUser.id
    ) {
      throw new ForbiddenException(
        'Access denied',
      );
    }

    return this.usersRepository.update(
      id,
      {
        fullName: dto.fullName,
      },
    );
  }

  async remove(
    id: string,
    currentUser: AuthUser,
  ) {
    const user =
      await this.usersRepository.findById(
        id,
      );

    if (!user) {
      throw new NotFoundException(
        'User not found',
      );
    }

    if (
      currentUser.role === Role.ADMIN
    ) {
      if (
        user.role !== Role.MANAGER
      ) {
        throw new ForbiddenException(
          'Admin faqat manager o‘chira oladi',
        );
      }

      return this.usersRepository.softDelete(
        id,
      );
    }

    if (
      currentUser.role === Role.MANAGER
    ) {
      if (
        user.role !== Role.WAITER
      ) {
        throw new ForbiddenException(
          'Manager faqat waiter o‘chira oladi',
        );
      }

      if (
        user.createdById !==
        currentUser.id
      ) {
        throw new ForbiddenException(
          'Access denied',
        );
      }

      return this.usersRepository.softDelete(
        id,
      );
    }

    throw new ForbiddenException(
      'Permission denied',
    );
  }

  async changeStatus(
  id: string,
  dto: ChangeStatusDto,
  currentUser: AuthUser,
) {
  const user =
    await this.usersRepository.findById(id);

  if (!user) {
    throw new NotFoundException(
      'User not found',
    );
  }

  /**
   * ADMIN -> MANAGER
   */
  if (
    currentUser.role === Role.ADMIN
  ) {
    if (
      user.role !== Role.MANAGER
    ) {
      throw new ForbiddenException(
        'Admin faqat manager statusini o‘zgartira oladi',
      );
    }

    return this.usersRepository.changeStatus(
      id,
      dto.status,
    );
  }

  /**
   * MANAGER -> WAITER
   */
  if (
    currentUser.role === Role.MANAGER
  ) {
    if (
      user.role !== Role.WAITER
    ) {
      throw new ForbiddenException(
        'Manager faqat waiter statusini o‘zgartira oladi',
      );
    }

    if (
      user.createdById !==
      currentUser.id
    ) {
      throw new ForbiddenException(
        'Access denied',
      );
    }

    return this.usersRepository.changeStatus(
      id,
      dto.status,
    );
  }

  throw new ForbiddenException(
    'Permission denied',
  );
}
}