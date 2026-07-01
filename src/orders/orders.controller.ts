import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';



import { Role } from '@prisma/client';


import { CreateOrderDto } from './dto/create-order.dto';
import { AddOrderItemDto } from './dto/add-order-item.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryOrderDto } from './dto/query-order.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActiveUserGuard } from '../auth/guards/active-user.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { UpdateServiceFeeDto } from './dto/update-service-fee.dto';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(
  JwtAuthGuard,
  ActiveUserGuard,
  RolesGuard,
)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  @ApiOperation({
    summary: 'Create order',
  })
  async create(
    @Body()
    dto: CreateOrderDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.ordersService.create(
      dto,
      currentUser,
    );
  }

  @Post(':id/items')
  @HttpCode(HttpStatus.CREATED)
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  @ApiOperation({
    summary: 'Add item to order',
  })
  async addItem(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @Body()
    dto: AddOrderItemDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.ordersService.addItem(
      id,
      dto,
      currentUser,
    );
  }

  @Get()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  @ApiOperation({
    summary: 'Get all orders',
  })
  async findAll(
    @Query()
    query: QueryOrderDto,
  ) {
    return this.ordersService.findAll(
      query,
    );
  }

  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  @ApiOperation({
    summary: 'Get order by id',
  })
  async findOne(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.ordersService.findOne(
      id,
      currentUser,
    );
  }

  @Patch(':id/status')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  @ApiOperation({
    summary: 'Update order status',
  })
  async updateStatus(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @Body()
    dto: UpdateOrderStatusDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.ordersService.updateStatus(
      id,
      dto,
      currentUser,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  @ApiOperation({
    summary: 'Delete order',
  })
  async remove(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.ordersService.remove(
      id,
      currentUser,
    );
  }

  @Patch(':id/service-fee')
@Roles(
  Role.ADMIN,
  Role.MANAGER,
)
async updateServiceFee(
  @Param(
    'id',
    ParseUUIDPipe,
  )
  id: string,

  @Body()
  dto: UpdateServiceFeeDto,
) {
  return this.ordersService.updateServiceFee(
    id,
    dto,
  );
}
}