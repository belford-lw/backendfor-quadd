import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import type { AuthUser } from '../auth/interfaces/auth-user.interface';

import { CategoriesRepository } from '../category/repositories/categories.repository';
import { ProductsRepository } from './repositories/products.repository';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { ChangeProductStatusDto } from './dto/change-product-status.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly categoriesRepository: CategoriesRepository,
  ) {}

  async create(
    dto: CreateProductDto,
    currentUser: AuthUser,
  ) {
    const category =
      await this.categoriesRepository.findById(
        dto.categoryId,
      );

    if (!category) {
      throw new NotFoundException(
        'Category not found',
      );
    }

    if (!category.isActive) {
      throw new ConflictException(
        'Category is inactive',
      );
    }

    const productBySlug =
      await this.productsRepository.findBySlug(
        dto.slug,
      );

    if (productBySlug) {
      throw new ConflictException(
        'Product slug already exists',
      );
    }

    const productByName =
      await this.productsRepository.findByName(
        dto.name,
      );

    if (productByName) {
      throw new ConflictException(
        'Product name already exists',
      );
    }

    return this.productsRepository.create({
      name: dto.name.trim(),

      slug: dto.slug
        .trim()
        .toLowerCase(),

      description:
        dto.description?.trim(),

      price: dto.price,

      imageUrl: dto.imageUrl,

      isAvailable: true,

      category: {
        connect: {
          id: dto.categoryId,
        },
      },
    });
  }

  async findAll(
    query: QueryProductDto,
  ) {
    return this.productsRepository.findMany(
      query,
    );
  }

  async findOne(
    id: string,
  ) {
    const product =
      await this.productsRepository.findById(
        id,
      );

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    return product;
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    currentUser: AuthUser,
  ) {
    const product =
      await this.productsRepository.findById(
        id,
      );

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    if (dto.categoryId) {
      const category =
        await this.categoriesRepository.findById(
          dto.categoryId,
        );

      if (!category) {
        throw new NotFoundException(
          'Category not found',
        );
      }
    }

    if (dto.slug) {
      const existing =
        await this.productsRepository.findBySlug(
          dto.slug,
        );

      if (
        existing &&
        existing.id !== id
      ) {
        throw new ConflictException(
          'Product slug already exists',
        );
      }
    }

    if (dto.name) {
      const existing =
        await this.productsRepository.findByName(
          dto.name,
        );

      if (
        existing &&
        existing.id !== id
      ) {
        throw new ConflictException(
          'Product name already exists',
        );
      }
    }

    return this.productsRepository.update(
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

        ...(dto.description !==
          undefined && {
          description:
            dto.description,
        }),

        ...(dto.price !==
          undefined && {
          price: dto.price,
        }),

        ...(dto.imageUrl !==
          undefined && {
          imageUrl:
            dto.imageUrl,
        }),

        ...(dto.categoryId && {
          category: {
            connect: {
              id: dto.categoryId,
            },
          },
        }),
      },
    );
  }

  async changeStatus(
    id: string,
    dto: ChangeProductStatusDto,
    currentUser: AuthUser,
  ) {
    const product =
      await this.productsRepository.findById(
        id,
      );

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    return this.productsRepository.changeStatus(
      id,
      dto.isAvailable,
    );
  }

  async remove(
    id: string,
    currentUser: AuthUser,
  ) {
    const product =
      await this.productsRepository.findById(
        id,
      );

    if (!product) {
      throw new NotFoundException(
        'Product not found',
      );
    }

    return this.productsRepository.delete(
      id,
    );
  }
}