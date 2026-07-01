import { Module } from '@nestjs/common';

import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

import { OrdersRepository } from './repositories/orders.repository';
import { OrderItemsRepository } from './repositories/order-items.repository';

import { PrismaModule } from '../prisma/prisma.module';

import { TablesModule } from '../tables/tables.module';
import { ProductsModule } from '../products/products.module';

import { TablesRepository } from '../tables/repositories/tables.repository';
import { ProductsRepository } from '../products/repositories/products.repository';

@Module({
  imports: [
    PrismaModule,

    TablesModule,
    ProductsModule,
  ],

  controllers: [
    OrdersController,
  ],

  providers: [
    OrdersService,

    OrdersRepository,
    OrderItemsRepository,

    TablesRepository,
    ProductsRepository,
  ],

  exports: [
    OrdersService,
  ],
})
export class OrdersModule {}