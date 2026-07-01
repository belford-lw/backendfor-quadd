import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  Role,
  TableStatus,
} from '@prisma/client';


import { TablesRepository } from './repositories/tables.repository';

import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { QueryTableDto } from './dto/query-table.dto';
import { ChangeTableStatusDto } from './dto/change-table-status.dto';
import { AuthUser } from 'src/auth/interfaces/auth-user.interface';

@Injectable()
export class TablesService {
  constructor(
    private readonly tablesRepository: TablesRepository,
  ) {}

  async create(
    dto: CreateTableDto,
    currentUser: AuthUser,
  ) {
    const exists =
      await this.tablesRepository.findByNumber(
        dto.number,
      );

    if (exists) {
      throw new ConflictException(
        'Table number already exists',
      );
    }

    return this.tablesRepository.create({
      number: dto.number,
      capacity: dto.capacity,
      status: TableStatus.AVAILABLE,
    });
  }

  async findAll(
    query: QueryTableDto,
    currentUser: AuthUser,
  ) {
    return this.tablesRepository.findMany(
      query,
    );
  }

  async findOne(
    id: string,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        id,
      );

    if (!table) {
      throw new NotFoundException(
        'Table not found',
      );
    }

    return table;
  }

  async update(
    id: string,
    dto: UpdateTableDto,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        id,
      );

    if (!table) {
      throw new NotFoundException(
        'Table not found',
      );
    }

    return this.tablesRepository.update(
      id,
      {
        capacity: dto.capacity,
      },
    );
  }

  async changeStatus(
    id: string,
    dto: ChangeTableStatusDto,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        id,
      );

    if (!table) {
      throw new NotFoundException(
        'Table not found',
      );
    }

    if (
      table.status ===
        TableStatus.OCCUPIED &&
      dto.status ===
        TableStatus.DISABLED
    ) {
      throw new ConflictException(
        'Occupied table cannot be disabled',
      );
    }

    return this.tablesRepository.changeStatus(
      id,
      dto.status,
    );
  }

  async occupy(
    tableId: string,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        tableId,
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
      throw new ConflictException(
        'Table disabled',
      );
    }

    if (
      table.status ===
      TableStatus.RESERVED
    ) {
      throw new ConflictException(
        'Table reserved',
      );
    }

    if (
      table.status ===
      TableStatus.OCCUPIED
    ) {
      throw new ConflictException(
        'Table already occupied',
      );
    }

    return this.tablesRepository.occupy(
      table.id,
      currentUser.id,
    );
  }

  async release(
    tableId: string,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        tableId,
      );

    if (!table) {
      throw new NotFoundException(
        'Table not found',
      );
    }

    if (
      table.status !==
      TableStatus.OCCUPIED
    ) {
      throw new ConflictException(
        'Table already available',
      );
    }

    if (
      currentUser.role ===
      Role.WAITER
    ) {
      if (
        table.occupiedById !==
        currentUser.id
      ) {
        throw new ForbiddenException(
          'You can release only your own table',
        );
      }
    }

    return this.tablesRepository.release(
      table.id,
    );
  }

  async remove(
    id: string,
    currentUser: AuthUser,
  ) {
    const table =
      await this.tablesRepository.findById(
        id,
      );

    if (!table) {
      throw new NotFoundException(
        'Table not found',
      );
    }

    if (
      table.status ===
      TableStatus.OCCUPIED
    ) {
      throw new ConflictException(
        'Occupied table cannot be deleted',
      );
    }

    return this.tablesRepository.delete(
      id,
    );
  }
}