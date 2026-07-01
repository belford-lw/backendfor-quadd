import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { Role } from '@prisma/client';

import { ProductsService } from './products.service';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { ChangeProductStatusDto } from './dto/change-product-status.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActiveUserGuard } from '../auth/guards/active-user.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import type { AuthUser } from '../auth/interfaces/auth-user.interface';

@Controller('products')
@UseGuards(
  JwtAuthGuard,
  ActiveUserGuard,
  RolesGuard,
)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  /**
   * ADMIN, MANAGER
   */
  @Post()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  create(
    @Body()
    dto: CreateProductDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.productsService.create(
      dto,
      currentUser,
    );
  }

  /**
   * HAMMA KO'RADI
   */
  @Get()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  findAll(
    @Query()
    query: QueryProductDto,
  ) {
    return this.productsService.findAll(
      query,
    );
  }

  /**
   * HAMMA KO'RADI
   */
  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  findOne(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,
  ) {
    return this.productsService.findOne(
      id,
    );
  }

  /**
   * ADMIN, MANAGER
   */
  @Patch(':id')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  update(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @Body()
    dto: UpdateProductDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.productsService.update(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * Product yoqish/o'chirish
   */
  @Patch(':id/status')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  changeStatus(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @Body()
    dto: ChangeProductStatusDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.productsService.changeStatus(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * ADMIN, MANAGER
   */
  @Delete(':id')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  remove(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.productsService.remove(
      id,
      currentUser,
    );
  }
}