  import { Module } from '@nestjs/common';
  import { JwtModule } from '@nestjs/jwt';

  import { PrismaModule } from 'src/prisma/prisma.module';

  import { AuthController } from './auth.controller';
  import { AuthService } from './auth.service';
  import { AuthRepository } from './repository/auth.repository';

  import { JwtStrategy } from './strategies/jwt.strategy';
  import { RefreshStrategy } from './strategies/refresh.strategy';

  @Module({
    imports: [
      JwtModule.register({}),
      PrismaModule,
    ],

    controllers: [AuthController],

    providers: [
      AuthService,
      AuthRepository,
      JwtStrategy,
      RefreshStrategy,
    ],

    exports: [AuthService],
  })
  export class AuthModule {}