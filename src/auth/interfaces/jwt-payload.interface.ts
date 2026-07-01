import {
  Role,
  UserStatus,
} from '@prisma/client';

export interface JwtPayload {
  sub: string;
  role: Role;
  status: UserStatus;
}