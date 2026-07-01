import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import * as argon2 from 'argon2';
import { AuthRepository } from './repository/auth.repository';
import { LoginDto } from './dto/login.dto';



@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user =
      await this.authRepository.findByUsername(
        dto.username,
      );

    if (!user) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    const isValid =
      await argon2.verify(
        user.passwordHash,
        dto.password,
      );

    if (!isValid) {
      throw new UnauthorizedException(
        'Invalid credentials',
      );
    }

    if (user.status === 'BLOCKED') {
      throw new ForbiddenException(
        'User blocked',
      );
    }

    return this.generateTokens(user);
  }

  async generateTokens(user: any) {
    const payload = {
      sub: user.id,
      role: user.role,
    };

    const accessToken =
      await this.jwtService.signAsync(
        payload,
        {
          secret:
            this.configService.get(
              'JWT_ACCESS_SECRET',
            ),

          expiresIn:
            this.configService.get(
              'JWT_ACCESS_EXPIRES',
            ) ?? '15m',
        },
      );

    const refreshToken =
      await this.jwtService.signAsync(
        payload,
        {
          secret:
            this.configService.get(
              'JWT_REFRESH_SECRET',
            ),

          expiresIn:
            this.configService.get(
              'JWT_REFRESH_EXPIRES',
            ) ?? '7d',
        },
      );

    const tokenHash =
      await argon2.hash(
        refreshToken,
      );

    await this.authRepository.createRefreshToken(
      {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(
          Date.now() +
            7 *
              24 *
              60 *
              60 *
              1000,
        ),
      },
    );

return {
  accessToken,
  refreshToken,
  user: {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    role: user.role,
    status: user.status,
  },
};
  }

  async refresh(
    refreshToken: string,
  ) {
    const payload =
      await this.jwtService.verifyAsync(
        refreshToken,
        {
          secret:
            this.configService.get(
              'JWT_REFRESH_SECRET',
            ),
        },
      );

    const tokens =
      await this.authRepository.findUserTokens(
        payload.sub,
      );

    let validToken = false;

    for (const token of tokens) {
      const isValid =
        await argon2.verify(
          token.tokenHash,
          refreshToken,
        );

      if (isValid) {
        validToken = true;
        break;
      }
    }

    if (!validToken) {
      throw new UnauthorizedException(
        'Invalid refresh token',
      );
    }

    const user =
      await this.authRepository.findById(
        payload.sub,
      );

    if (!user) {
      throw new UnauthorizedException();
    }

    await this.authRepository.revokeUserTokens(
      user.id,
    );

    return this.generateTokens(user);
  }

  async logout(
    userId: string,
  ) {
    await this.authRepository.revokeUserTokens(
      userId,
    );

    return {
      message:
        'Logged out successfully',
    };
  }

  async me(
    userId: string,
  ) {
    const user =
      await this.authRepository.findById(
        userId,
      );

    if (!user) {
      throw new UnauthorizedException();
    }

    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      role: user.role,
      status: user.status,
    };
  }
}