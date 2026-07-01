import { Module } from '@nestjs/common';

import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

import { ProductsRepository } from './repositories/products.repository';

import { CategoriesRepository } from '../category/repositories/categories.repository';

@Module({
  controllers: [
    ProductsController,
  ],

  providers: [
    ProductsService,
    ProductsRepository,

    // Category mavjudligini tekshirish uchun
    CategoriesRepository,
  ],

  exports: [
    ProductsService,
    ProductsRepository,
  ],
})
export class ProductsModule {}