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


import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { ChangeCategoryStatusDto } from './dto/change-category-status.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActiveUserGuard } from '../auth/guards/active-user.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CategoriesService } from './categories.service';

@Controller('categories')
@UseGuards(
  JwtAuthGuard,
  ActiveUserGuard,
  RolesGuard,
)
export class CategoriesController {
  constructor(
    private readonly categoriesService: CategoriesService,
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
    dto: CreateCategoryDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.categoriesService.create(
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
    query: QueryCategoryDto,
  ) {
    return this.categoriesService.findAll(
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
    return this.categoriesService.findOne(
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
    dto: UpdateCategoryDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.categoriesService.update(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * ADMIN, MANAGER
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
    dto: ChangeCategoryStatusDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.categoriesService.changeStatus(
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
    return this.categoriesService.remove(
      id,
      currentUser,
    );
  }
}