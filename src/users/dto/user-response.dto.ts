import { Role } from '@prisma/client';

export class UserResponseDto {
  id: string;

  fullName: string;

  username: string;

  role: Role;

  status: string;

  createdAt: Date;
}