import {
  IsEnum,
  IsString,
  Length,
  Matches,
} from 'class-validator';

import { Transform } from 'class-transformer';

import { Role } from '@prisma/client';

export class CreateUserDto {
  @Transform(({ value }) => value?.trim())
  @IsString()
  @Length(3, 100)
  fullName: string;

  @Transform(({ value }) =>
    value?.trim().toLowerCase(),
  )
  @IsString()
  @Length(3, 30)
  @Matches(/^[a-z0-9_]+$/, {
    message:
      'Username faqat harf, raqam va _ dan iborat bo‘lishi kerak',
  })
  username: string;

  @IsString()
  @Length(8, 50)
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
    {
      message:
        'Parolda katta harf, kichik harf va raqam bo‘lishi kerak',
    },
  )
  password: string;

  @IsEnum(Role)
  role: Role;
}