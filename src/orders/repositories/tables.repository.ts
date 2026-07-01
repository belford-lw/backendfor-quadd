import { Injectable } from '@nestjs/common';

import {
  Prisma,
  Table,
  TableStatus,
} from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TablesRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.TableCreateInput,
  ): Promise<Table> {
    return this.prisma.table.create({
      data,

      include: {
        occupiedBy: true,
      },
    });
  }

  async findById(
    id: string,
  ) {
    return this.prisma.table.findUnique({
      where: {
        id,
      },

      include: {
        occupiedBy: true,
        orders: true,
      },
    });
  }

  async findByNumber(
    number: number,
  ) {
    return this.prisma.table.findUnique({
      where: {
        number,
      },
    });
  }

  async findMany(
    page = 1,
    limit = 10,
    status?: TableStatus,
  ) {
    const skip =
      (page - 1) * limit;

    const where: Prisma.TableWhereInput =
      {};

    if (status) {
      where.status = status;
    }

    const [items, total] =
      await this.prisma.$transaction([
        this.prisma.table.findMany({
          where,

          skip,

          take: limit,

          orderBy: {
            number: 'asc',
          },

          include: {
            occupiedBy: true,
          },
        }),

        this.prisma.table.count({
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
    data: Prisma.TableUpdateInput,
  ): Promise<Table> {
    return this.prisma.table.update({
      where: {
        id,
      },

      data,

      include: {
        occupiedBy: true,
      },
    });
  }

  async occupy(
    tableId: string,
    userId: string,
  ) {
    return this.prisma.table.update({
      where: {
        id: tableId,
      },

      data: {
        status:
          TableStatus.OCCUPIED,

        occupiedBy: {
          connect: {
            id: userId,
          },
        },

        occupiedAt: new Date(),
      },
    });
  }

  async release(
    tableId: string,
  ) {
    return this.prisma.table.update({
      where: {
        id: tableId,
      },

      data: {
        status:
          TableStatus.AVAILABLE,

        occupiedBy: {
          disconnect: true,
        },

        occupiedAt: null,
      },
    });
  }

  async changeStatus(
    id: string,
    status: TableStatus,
  ) {
    return this.prisma.table.update({
      where: {
        id,
      },

      data: {
        status,
      },
    });
  }

  async delete(
    id: string,
  ) {
    return this.prisma.table.delete({
      where: {
        id,
      },
    });
  }

  async count() {
    return this.prisma.table.count();
  }
}