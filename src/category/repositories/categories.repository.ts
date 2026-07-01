import { Injectable } from '@nestjs/common';

import {
  Category,
  Prisma,
} from '@prisma/client';

import { PrismaService } from 'src/prisma/prisma.service';

import { QueryCategoryDto } from '../dto/query-category.dto';

@Injectable()
export class CategoriesRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.CategoryCreateInput,
  ): Promise<Category> {
    return this.prisma.category.create({
      data,
    });
  }

  async findById(
    id: string,
  ): Promise<Category | null> {
    return this.prisma.category.findUnique({
      where: {
        id,
      },
    });
  }

  async findByName(
    name: string,
  ): Promise<Category | null> {
    return this.prisma.category.findUnique({
      where: {
        name,
      },
    });
  }

  async findBySlug(
    slug: string,
  ): Promise<Category | null> {
    return this.prisma.category.findUnique({
      where: {
        slug,
      },
    });
  }

  async findMany(
    query: QueryCategoryDto,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
    } = query;

    const skip =
      (page - 1) * limit;

    const where: Prisma.CategoryWhereInput =
      {};

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          slug: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [items, total] =
      await this.prisma.$transaction([
        this.prisma.category.findMany({
          where,

          skip,

          take: limit,

          orderBy: {
            createdAt: 'desc',
          },

          include: {
            _count: {
              select: {
                products: true,
              },
            },
          },
        }),

        this.prisma.category.count({
          where,
        }),
      ]);

    return {
      items,

      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(
          total / limit,
        ),
      },
    };
  }

  async update(
    id: string,
    data: Prisma.CategoryUpdateInput,
  ): Promise<Category> {
    return this.prisma.category.update({
      where: {
        id,
      },

      data,
    });
  }

  async changeStatus(
    id: string,
    isActive: boolean,
  ): Promise<Category> {
    return this.prisma.category.update({
      where: {
        id,
      },

      data: {
        isActive,
      },
    });
  }

  async delete(
    id: string,
  ): Promise<Category> {
    return this.prisma.category.delete({
      where: {
        id,
      },
    });
  }

  async count(): Promise<number> {
    return this.prisma.category.count();
  }
}