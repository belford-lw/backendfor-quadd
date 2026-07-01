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

import {
  Role,
} from '@prisma/client';


import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { QueryTableDto } from './dto/query-table.dto';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ActiveUserGuard } from 'src/auth/guards/active-user.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { type AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { ChangeTableStatusDto } from './dto/change-table-status.dto';
import { TablesService } from './tables.service';




@Controller('tables')
@UseGuards(
  JwtAuthGuard,
  ActiveUserGuard,
  RolesGuard,
)
export class TablesController {
  constructor(
    private readonly tablesService: TablesService,
  ) {}

  /**
   * MANAGER stol yaratadi
   */
  @Post()
  @Roles(
    Role.MANAGER,
    Role.ADMIN,
  )
  create(
    @Body()
    dto: CreateTableDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.create(
      dto,
      currentUser,
    );
  }

  /**
   * Barcha stollar
   */
  @Get()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
    Role.WAITER,
  )
  findAll(
    @Query()
    query: QueryTableDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.findAll(
      query,
      currentUser,
    );
  }

  /**
   * Bitta stol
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

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.findOne(
      id,
      currentUser,
    );
  }

  /**
   * Stol update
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
    dto: UpdateTableDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.update(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * Stol statusini o'zgartirish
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
    dto: ChangeTableStatusDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.changeStatus(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * Stolni band qilish
   */
  @Patch(':id/occupy')
  @Roles(
    Role.WAITER,
  )
  occupy(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.occupy(
      id,
      currentUser,
    );
  }

  /**
   * Stolni bo'shatish
   */
  @Patch(':id/release')
  @Roles(
    Role.WAITER,
    Role.MANAGER,
    Role.ADMIN,
  )
  release(
    @Param(
      'id',
      ParseUUIDPipe,
    )
    id: string,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.tablesService.release(
      id,
      currentUser,
    );
  }

  /**
   * Stol o'chirish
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
    return this.tablesService.remove(
      id,
      currentUser,
    );
  }
}