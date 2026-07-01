import {
  IsNumber,
  Min,
} from 'class-validator';

export class UpdateServiceFeeDto {
  @IsNumber()
  @Min(0)
  serviceFee: number;
}