import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import type { AuthUser } from '../auth/interfaces/auth-user.interface';

import { CategoriesRepository } from './repositories/categories.repository';

import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { QueryCategoryDto } from './dto/query-category.dto';
import { ChangeCategoryStatusDto } from './dto/change-category-status.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly categoriesRepository: CategoriesRepository,
  ) {}

  async create(
    dto: CreateCategoryDto,
    currentUser: AuthUser,
  ) {
    const existsByName =
      await this.categoriesRepository.findByName(
        dto.name,
      );

    if (existsByName) {
      throw new ConflictException(
        'Category name already exists',
      );
    }

    const existsBySlug =
      await this.categoriesRepository.findBySlug(
        dto.slug,
      );

    if (existsBySlug) {
      throw new ConflictException(
        'Category slug already exists',
      );
    }

    return this.categoriesRepository.create({
      name: dto.name.trim(),
      slug: dto.slug.trim().toLowerCase(),
      imageUrl: dto.imageUrl,
      isActive: true,
    });
  }

  async findAll(
    query: QueryCategoryDto,
  ) {
    return this.categoriesRepository.findMany(
      query,
    );
  }

  async findOne(
    id: string,
  ) {
    const category =
      await this.categoriesRepository.findById(
        id,
      );

    if (!category) {
      throw new NotFoundException(
        'Category not found',
      );
    }

    return category;
  }

  async update(
    id: string,
    dto: UpdateCategoryDto,
    currentUser: AuthUser,
  ) {
    const category =
      await this.categoriesRepository.findById(
        id,
      );

    if (!category) {
      throw new NotFoundException(
        'Category not found',
      );
    }

    if (dto.name) {
      const exists =
        await this.categoriesRepository.findByName(
          dto.name,
        );

      if (
        exists &&
        exists.id !== id
      ) {
        throw new ConflictException(
          'Category name already exists',
        );
      }
    }

    if (dto.slug) {
      const exists =
        await this.categoriesRepository.findBySlug(
          dto.slug,
        );

      if (
        exists &&
        exists.id !== id
      ) {
        throw new ConflictException(
          'Category slug already exists',
        );
      }
    }

    return this.categoriesRepository.update(
      id,
      {
        ...(dto.name && {
          name: dto.name.trim(),
        }),

        ...(dto.slug && {
          slug: dto.slug
            .trim()
            .toLowerCase(),
        }),

        ...(dto.imageUrl !== undefined && {
          imageUrl: dto.imageUrl,
        }),
      },
    );
  }

  async changeStatus(
    id: string,
    dto: ChangeCategoryStatusDto,
    currentUser: AuthUser,
  ) {
    const category =
      await this.categoriesRepository.findById(
        id,
      );

    if (!category) {
      throw new NotFoundException(
        'Category not found',
      );
    }

    return this.categoriesRepository.changeStatus(
      id,
      dto.isActive,
    );
  }

  async remove(
    id: string,
    currentUser: AuthUser,
  ) {
    const category =
      await this.categoriesRepository.findById(
        id,
      );

    if (!category) {
      throw new NotFoundException(
        'Category not found',
      );
    }

    /**
     * Keyinchalik Product moduli yozilganda:
     *
     * category._count.products > 0
     *
     * bo'lsa delete qilmaymiz
     */

    return this.categoriesRepository.delete(
      id,
    );
  }
}