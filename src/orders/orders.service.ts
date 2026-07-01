import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  OrderStatus,
  Role,
  TableStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import { OrdersRepository } from './repositories/orders.repository';
import { OrderItemsRepository } from './repositories/order-items.repository';

import { TablesRepository } from '../tables/repositories/tables.repository';
import { ProductsRepository } from '../products/repositories/products.repository';

import { CreateOrderDto } from './dto/create-order.dto';
import { AddOrderItemDto } from './dto/add-order-item.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { UpdateServiceFeeDto } from './dto/update-service-fee.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly orderItemsRepository: OrderItemsRepository,
    private readonly tablesRepository: TablesRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly prisma: PrismaService,
  ) {}
  async create(
  dto: CreateOrderDto,
  currentUser: AuthUser,
) {
  const table =
    await this.tablesRepository.findById(
      dto.tableId,
    );

  if (!table) {
    throw new NotFoundException(
      'Table not found',
    );
  }

  if (
    table.status ===
    TableStatus.DISABLED
  ) {
    throw new BadRequestException(
      'Table disabled',
    );
  }

  const existingOrder =
    await this.ordersRepository.findOpenOrderByTable(
      dto.tableId,
    );

  if (existingOrder) {
    throw new ConflictException(
      'Table already has open order',
    );
  }

  const order =
    await this.ordersRepository.create({
      table: {
        connect: {
          id: dto.tableId,
        },
      },

      waiter: {
        connect: {
          id: currentUser.id,
        },
      },

      subtotal: 0,
      serviceFee: 0,
      total: 0,
    });

  await this.tablesRepository.changeStatus(
    dto.tableId,
    TableStatus.OCCUPIED,
  );

  return order;
}
async addItem(
  orderId: string,
  dto: AddOrderItemDto,
  currentUser: AuthUser,
) {
  const order =
    await this.ordersRepository.findById(
      orderId,
    );

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  if (
    currentUser.role === Role.WAITER &&
    order.waiterId !== currentUser.id
  ) {
    throw new ForbiddenException();
  }

  if (
    order.status !== OrderStatus.OPEN
  ) {
    throw new BadRequestException(
      'Order closed',
    );
  }

  const product =
    await this.productsRepository.findById(
      dto.productId,
    );

  if (!product) {
    throw new NotFoundException(
      'Product not found',
    );
  }

  if (!product.isAvailable) {
    throw new BadRequestException(
      'Product unavailable',
    );
  }

  const unitPrice =
    Number(product.price);

  const totalPrice =
    unitPrice * dto.quantity;

  await this.orderItemsRepository.create({
    order: {
      connect: {
        id: orderId,
      },
    },

    product: {
      connect: {
        id: dto.productId,
      },
    },

    quantity: dto.quantity,

    unitPrice,

    totalPrice,
  });

  await this.recalculateOrder(
    orderId,
  );

  return this.ordersRepository.findById(
    orderId,
  );
}
async findOne(
  id: string,
  currentUser: AuthUser,
) {
  const order =
    await this.ordersRepository.findById(
      id,
    );

  if (!order) {
    throw new NotFoundException();
  }

  if (
    currentUser.role === Role.WAITER &&
    order.waiterId !== currentUser.id
  ) {
    throw new ForbiddenException();
  }

  return order;
}
async findAll(query: {
  page?: number;
  limit?: number;
}) {
  return this.ordersRepository.findMany(
    query.page,
    query.limit,
  );
}
async updateStatus(
  id: string,
  dto: UpdateOrderStatusDto,
  currentUser: AuthUser,
) {
  const order =
    await this.ordersRepository.findById(
      id,
    );

  if (!order) {
    throw new NotFoundException();
  }

  if (
    order.status ===
      OrderStatus.PAID ||
    order.status ===
      OrderStatus.CANCELLED
  ) {
    throw new BadRequestException(
      'Order already closed',
    );
  }

  const updated =
    await this.ordersRepository.updateStatus(
      id,
      dto.status,
    );

  if (
    dto.status === OrderStatus.PAID ||
    dto.status === OrderStatus.CANCELLED
  ) {
    await this.tablesRepository.changeStatus(
      order.tableId,
      TableStatus.AVAILABLE,
    );
  }

  return updated;
}

async remove(
  id: string,
  currentUser: AuthUser,
) {
  const order =
    await this.ordersRepository.findById(
      id,
    );

  if (!order) {
    throw new NotFoundException();
  }

  if (
    order.status === OrderStatus.PAID
  ) {
    throw new BadRequestException(
      'Paid order cannot be deleted',
    );
  }

  await this.orderItemsRepository.deleteMany(
    id,
  );

  return this.ordersRepository.delete(
    id,
  );
}
private async recalculateOrder(
  orderId: string,
) {
  const items =
    await this.orderItemsRepository.findByOrderId(
      orderId,
    );

  const subtotal =
    items.reduce(
      (sum, item) =>
        sum +
        Number(item.totalPrice),
      0,
    );

  const settings =
    await this.prisma.restaurantSettings.findFirst();

  const feePercent =
    Number(
      settings?.serviceFeePercent ?? 0,
    );

  const serviceFee =
    (subtotal * feePercent) / 100;

  const total =
    subtotal + serviceFee;

  await this.ordersRepository.updateTotals(
    orderId,
    subtotal,
    serviceFee,
    total,
  );
}

async updateServiceFee(
  orderId: string,
  dto: UpdateServiceFeeDto,
) {
  const order =
    await this.ordersRepository.findById(
      orderId,
    );

  if (!order) {
    throw new NotFoundException(
      'Order not found',
    );
  }

  if (
    order.status !==
    OrderStatus.OPEN
  ) {
    throw new BadRequestException(
      'Order already closed',
    );
  }

  const subtotal =
    Number(order.subtotal);

  const total =
    subtotal +
    dto.serviceFee;

  return this.ordersRepository.updateServiceFee(
    orderId,
    dto.serviceFee,
    total,
  );
}
}
