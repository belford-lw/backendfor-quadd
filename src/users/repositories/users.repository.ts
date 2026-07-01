import { Injectable } from '@nestjs/common';

import {
  Prisma,
  User,
  UserStatus,
} from '@prisma/client';

import { PrismaService } from 'src/prisma/prisma.service';

import { QueryUserDto } from '../dto/query-user.dto';

@Injectable()
export class UsersRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.UserCreateInput,
  ): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async findById(
    id: string,
  ): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findByUsername(
    username: string,
  ): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        username,
      },
    });
  }

  async findMany(
    query: QueryUserDto,
    createdById?: string,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
    } = query;

    const skip =
      (page - 1) * limit;

    const where: Prisma.UserWhereInput =
      {
        deletedAt: null,
      };

    if (createdById) {
      where.createdById =
        createdById;
    }

    if (search) {
      where.OR = [
        {
          fullName: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          username: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [items, total] =
      await this.prisma.$transaction([
        this.prisma.user.findMany({
          where,

          skip,

          take: limit,

          orderBy: {
            createdAt: 'desc',
          },

          select: {
            id: true,
            fullName: true,
            username: true,
            role: true,
            status: true,
            createdById: true,
            createdAt: true,
            updatedAt: true,
          },
        }),

        this.prisma.user.count({
          where,
        }),
      ]);

    return {
      items,

      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(
          total / limit,
        ),
      },
    };
  }

  async update(
    id: string,
    data: Prisma.UserUpdateInput,
  ) {
    return this.prisma.user.update({
      where: {
        id,
      },

      data,
    });
  }

  async softDelete(
    id: string,
  ) {
    return this.prisma.user.update({
      where: {
        id,
      },

      data: {
        deletedAt: new Date(),
      },
    });
  }

  async exists(
    id: string,
  ): Promise<boolean> {
    const count =
      await this.prisma.user.count({
        where: {
          id,
          deletedAt: null,
        },
      });

    return count > 0;
  }

  async count(
    createdById?: string,
  ) {
    return this.prisma.user.count({
      where: {
        deletedAt: null,
        ...(createdById && {
          createdById,
        }),
      },
    });
  }
  async changeStatus(
  id: string,
  status: UserStatus,
) {
  return this.prisma.user.update({
    where: {
      id,
    },
    data: {
      status,
    },
  });
}
}