import {
  IsInt,
  Max,
  Min,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class CreateTableDto {
  @Transform(({ value }) =>
    Number(value),
  )
  @IsInt()
  @Min(1)
  @Max(999)
  number: number;

  @Transform(({ value }) =>
    Number(value),
  )
  @IsInt()
  @Min(1)
  @Max(20)
  capacity: number;
}