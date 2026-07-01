import { IsBoolean } from 'class-validator';

export class ChangeProductStatusDto {
  @IsBoolean()
  isAvailable: boolean;
}