import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Min,
  IsUrl,
} from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @Length(2, 150)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(2, 150)
  @Matches(/^[a-z0-9-]+$/, {
    message:
      'Slug faqat kichik harf, raqam va "-" dan iborat bo‘lishi kerak',
  })
  slug?: string;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  description?: string;

  @IsOptional()
  @IsNumber(
    {
      maxDecimalPlaces: 2,
    },
    {
      message:
        'Price son bo‘lishi kerak',
    },
  )
  @Min(0, {
    message:
      'Price 0 dan kichik bo‘lishi mumkin emas',
  })
  price?: number;

  @IsOptional()
  @IsUrl(
    {},
    {
      message:
        'Image URL noto‘g‘ri formatda',
    },
  )
  imageUrl?: string;

  @IsOptional()
  @IsUUID('4', {
    message:
      'Category ID UUID formatda bo‘lishi kerak',
  })
  categoryId?: string;
}