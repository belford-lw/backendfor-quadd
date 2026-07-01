import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class ActiveUserGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request =
      context
        .switchToHttp()
        .getRequest();

    const user =
      request.user;

    if (!user) {
      return false;
    }

    if (
      user.status === 'BLOCKED'
    ) {
      throw new ForbiddenException(
        'User blocked',
      );
    }

    if (
      user.status === 'INACTIVE'
    ) {
      throw new ForbiddenException(
        'User inactive',
      );
    }

    return true;
  }
}