import { Injectable } from '@nestjs/common';

import {
  OrderItem,
  Prisma,
} from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OrderItemsRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(
    data: Prisma.OrderItemCreateInput,
  ): Promise<OrderItem> {
    return this.prisma.orderItem.create({
      data,

      include: {
        product: true,
        order: true,
      },
    });
  }

  async findByOrderId(
    orderId: string,
  ) {
    return this.prisma.orderItem.findMany({
      where: {
        orderId,
      },

      include: {
        product: true,
      },
    });
  }

  async findById(
    id: string,
  ) {
    return this.prisma.orderItem.findUnique({
      where: {
        id,
      },

      include: {
        product: true,
      },
    });
  }

  async delete(
    id: string,
  ) {
    return this.prisma.orderItem.delete({
      where: {
        id,
      },
    });
  }

  async deleteMany(
    orderId: string,
  ) {
    return this.prisma.orderItem.deleteMany({
      where: {
        orderId,
      },
    });
  }
  async updateQuantity(
  id: string,
  quantity: number,
  totalPrice: number,
) {
  return this.prisma.orderItem.update({
    where: {
      id,
    },

    data: {
      quantity,
      totalPrice,
    },

    include: {
      product: true,
    },
  });
}
}