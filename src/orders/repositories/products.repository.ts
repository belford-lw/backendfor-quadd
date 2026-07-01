import { Injectable } from '@nestjs/common';

import {
  Prisma,
  Product,
} from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';
import { QueryProductDto } from 'src/products/dto/query-product.dto';


@Injectable()
export class ProductsRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.ProductCreateInput,
  ): Promise<Product> {
    return this.prisma.product.create({
      data,

      include: {
        category: true,
      },
    });
  }

  async findById(
    id: string,
  ) {
    return this.prisma.product.findUnique({
      where: {
        id,
      },

      include: {
        category: true,

        orderItems: true,
      },
    });
  }

  async findBySlug(
    slug: string,
  ) {
    return this.prisma.product.findUnique({
      where: {
        slug,
      },
    });
  }

  async findByName(
    name: string,
  ) {
    return this.prisma.product.findFirst({
      where: {
        name,
      },
    });
  }

  async findMany(
    query: QueryProductDto,
  ) {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
    } = query;

    const skip =
      (page - 1) * limit;

    const where: Prisma.ProductWhereInput =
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

    if (categoryId) {
      where.categoryId =
        categoryId;
    }

    const [items, total] =
      await this.prisma.$transaction([
        this.prisma.product.findMany({
          where,

          skip,

          take: limit,

          orderBy: {
            createdAt: 'desc',
          },

          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },

            _count: {
              select: {
                orderItems: true,
              },
            },
          },
        }),

        this.prisma.product.count({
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
    data: Prisma.ProductUpdateInput,
  ): Promise<Product> {
    return this.prisma.product.update({
      where: {
        id,
      },

      data,

      include: {
        category: true,
      },
    });
  }

  async changeStatus(
    id: string,
    isAvailable: boolean,
  ) {
    return this.prisma.product.update({
      where: {
        id,
      },

      data: {
        isAvailable,
      },
    });
  }

  async delete(
    id: string,
  ) {
    return this.prisma.product.delete({
      where: {
        id,
      },
    });
  }

  async count() {
    return this.prisma.product.count();
  }

  async existsInOrders(
    productId: string,
  ) {
    const count =
      await this.prisma.orderItem.count({
        where: {
          productId,
        },
      });

    return count > 0;
  }
}