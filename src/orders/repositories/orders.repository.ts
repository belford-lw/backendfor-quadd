import { Injectable } from '@nestjs/common';

import {
  Order,
  Prisma,
  OrderStatus,
} from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OrdersRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.OrderCreateInput,
  ): Promise<Order> {
    return this.prisma.order.create({
      data,

      include: {
        waiter: true,
        table: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async findById(
    id: string,
  ) {
    return this.prisma.order.findUnique({
      where: {
        id,
      },

      include: {
        waiter: true,

        table: true,

        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async findOpenOrderByTable(
    tableId: string,
  ) {
    return this.prisma.order.findFirst({
      where: {
        tableId,

        status: OrderStatus.OPEN,
      },
    });
  }

  async findMany(
    page = 1,
    limit = 10,
  ) {
    const skip =
      (page - 1) * limit;

    const [items, total] =
      await this.prisma.$transaction([
        this.prisma.order.findMany({
          skip,

          take: limit,

          orderBy: {
            createdAt: 'desc',
          },

          include: {
            waiter: true,

            table: true,

            items: {
              include: {
                product: true,
              },
            },
          },
        }),

        this.prisma.order.count(),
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

  async updateTotals(
    id: string,
    subtotal: number,
    serviceFee: number,
    total: number,
  ) {
    return this.prisma.order.update({
      where: {
        id,
      },

      data: {
        subtotal,

        serviceFee,

        total,
      },
    });
  }

  async updateStatus(
    id: string,
    status: OrderStatus,
  ) {
    return this.prisma.order.update({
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
    return this.prisma.order.delete({
      where: {
        id,
      },
    });
  }
  async findOpenOrderByWaiter(
  waiterId: string,
) {
  return this.prisma.order.findFirst({
    where: {
      waiterId,
      status: OrderStatus.OPEN,
    },

    include: {
      items: true,
      table: true,
    },
  });
}

async updateServiceFee(
  id: string,
  serviceFee: number,
  total: number,
) {
  return this.prisma.order.update({
    where: {
      id,
    },

    data: {
      serviceFee,
      total,
    },
  });
}
}