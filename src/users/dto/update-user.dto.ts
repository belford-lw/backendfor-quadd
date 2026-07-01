import {
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class UpdateUserDto {
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  @Length(3, 100)
  fullName?: string;
}