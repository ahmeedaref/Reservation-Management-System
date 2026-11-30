import { Injectable, UnauthorizedException, } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'fs';
import { UserRepo } from '../../../users/UserRepo';

interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    tokenUse: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        configService: ConfigService,
        private readonly userRepo: UserRepo,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,

            secretOrKey: readFileSync(
                configService.getOrThrow<string>('JWT_PUBLIC_KEY_PATH'),
            ),

            algorithms: ['RS256'],
        });
    }

    async validate(payload: JwtPayload) {

        if (payload.tokenUse !== 'access') {
            throw new UnauthorizedException('Invalid access token');
        }

        const user = await this.userRepo.findById(payload.sub);

        if (!user || !user.isActive) {
            throw new UnauthorizedException(
                'User not found or account is inactive',
            );
        }

        return {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
        };
    }
}
