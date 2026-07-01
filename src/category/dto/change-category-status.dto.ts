    import {
  IsBoolean,
} from 'class-validator';

export class ChangeCategoryStatusDto {
  @IsBoolean()
  isActive: boolean;
}