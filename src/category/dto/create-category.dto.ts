    
import {
  IsOptional,
  IsString,
  Length,
  Matches,
  IsUrl,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @Length(2, 100)
  name: string;

  @IsString()
  @Length(2, 120)
  @Matches(/^[a-z0-9-]+$/)
  slug: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}