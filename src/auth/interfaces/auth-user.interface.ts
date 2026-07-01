import {
  Role,
  UserStatus,
} from '@prisma/client';

export interface AuthUser {
  id: string;
  role: Role;
  status: UserStatus;
}