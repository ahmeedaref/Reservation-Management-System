import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema';
import { StringValue } from 'ms';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './strategies/jwt.strategy/jwt.strategy';
import { readFileSync } from 'fs';


@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        privateKey: readFileSync(
          configService.getOrThrow<string>('JWT_PRIVATE_KEY_PATH'),
        ),
        publicKey: readFileSync(
          configService.getOrThrow<string>('JWT_PUBLIC_KEY_PATH'),
        ),
        signOptions: {
          algorithm: 'RS256',
          expiresIn: (
            configService.get<string>('JWT_ACCESS_EXPIRES_IN', '15m')
          ) as StringValue,
        },
        verifyOptions: {
          algorithms: ['RS256'],
        },
      }),
    }),
    UsersModule,

  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
  exports: [JwtModule],

})
export class AuthModule { }
