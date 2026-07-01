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

import { UsersService } from './users.service';


import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { type AuthUser } from 'src/auth/interfaces/auth-user.interface';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { ActiveUserGuard } from 'src/auth/guards/active-user.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { ChangeStatusDto } from './dto/change-status.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';



@Controller('users')
@UseGuards(
  JwtAuthGuard,
  ActiveUserGuard,
  RolesGuard,
)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  /**
   * ADMIN -> MANAGER
   * MANAGER -> WAITER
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
  dto: ChangeStatusDto,

  @CurrentUser()
  currentUser: AuthUser,
) {
  return this.usersService.changeStatus(
    id,
    dto,
    currentUser,
  );
}
  @Post()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  create(
    @Body() dto: CreateUserDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.usersService.create(
      dto,
      currentUser,
    );
  }

  /**
   * User list
   * ADMIN -> all
   * MANAGER -> own waiters
   */
  @Get()
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
  )
  findAll(
    @Query()
    query: QueryUserDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.usersService.findAll(
      query,
      currentUser,
    );
  }

  /**
   * User detail
   */
  @Get(':id')
  @Roles(
    Role.ADMIN,
    Role.MANAGER,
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
    return this.usersService.findOne(
      id,
      currentUser,
    );
  }

  /**
   * Update user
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
    dto: UpdateUserDto,

    @CurrentUser()
    currentUser: AuthUser,
  ) {
    return this.usersService.update(
      id,
      dto,
      currentUser,
    );
  }

  /**
   * Soft delete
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
    return this.usersService.remove(
      id,
      currentUser,
    );
  }
}