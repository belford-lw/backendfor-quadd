import {
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class UpdateTableDto {
  @IsOptional()
  @Transform(({ value }) =>
    Number(value),
  )
  @IsInt()
  @Min(1)
  @Max(20)
  capacity?: number;
}