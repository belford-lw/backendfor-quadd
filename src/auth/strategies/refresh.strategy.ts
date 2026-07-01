import { Injectable } from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';

import { ConfigService } from '@nestjs/config';

import {
  ExtractJwt,
  Strategy,
} from 'passport-jwt';

@Injectable()
export class RefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    config: ConfigService,
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromBodyField(
          'refreshToken',
        ),

      secretOrKey:
        config.get<string>(
          'JWT_REFRESH_SECRET',
        ),

      passReqToCallback: true,
    });
  }

async validate(
  req: any,
  payload: any,
) {
  return {
    ...payload,
    refreshToken: req.body.refreshToken,
  };
}
}