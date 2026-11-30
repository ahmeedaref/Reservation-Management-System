import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UserRepo } from '../users/UserRepo';
import { CreateUserDto } from '../users/DTOs/createUser.dto'
import { Role } from '../common/Enums/role.enum';
import * as bycrpt from 'bcrypt'
import { LoginDto } from './dto/login.dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { StringValue } from 'ms';
@Injectable()
export class AuthService {
    constructor(
        private readonly UserRepo: UserRepo,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,

    ) { }

    async register(data: CreateUserDto) {
        const UserExist = await this.UserRepo.findByEmail(data.email);
        if (UserExist) {
            throw new ConflictException('Email is already exist')
        }
        const hashPassword = await bycrpt.hash(data.password, 10)
        const User = await this.UserRepo.create({ name: data.name, email: data.email, password: hashPassword, role: Role.CUSTOMER })
        return {
            message: 'Regiteration Done Successfully ',
            User
        }
    }

    async login(data: LoginDto) {
        const userExist = await this.UserRepo.findByEmail(data.email)
        if (!userExist) {
            throw new UnauthorizedException('Invalid email')
        }
        if (!userExist.isActive) {
            throw new UnauthorizedException('Your account is not active ')
        }
        const comparedPassword = await bycrpt.compare(data.password, userExist.password,)
        if (!comparedPassword) {
            throw new UnauthorizedException('Wrong Password ')
        }
        const payload = {
            sub: userExist._id.toString(),
            email: userExist.email,
            role: userExist.role,
        }
        const accessToken = await this.jwtService.signAsync(
            {
                ...payload,
                tokenUse: 'access',
            },
            {
                algorithm: 'RS256',
            },
        );
        const refreshToken = await this.jwtService.signAsync(
            {
                ...payload,
                tokenUse: 'refresh',
            },
            {
                algorithm: 'RS256',
                expiresIn: (
                    this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d')
                ) as StringValue,
            },

        );

        return { message: 'Logged Successfuly', accessToken, refreshToken };


    }
    async Refresh_token(refreshToken: string) {
        try {
            const decoded = await this.jwtService.verifyAsync<{
                sub: string;
                tokenUse: string;
            }>(refreshToken, {
                algorithms: ['RS256'],
            });

            if (decoded.tokenUse !== 'refresh') {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const user = await this.UserRepo.findById(decoded.sub);

            if (!user || !user.isActive) {
                throw new UnauthorizedException('Account not found or inactive');
            }

            const newAccessToken = await this.jwtService.signAsync(
                {
                    sub: user._id.toString(),
                    email: user.email,
                    role: user.role,
                    tokenUse: 'access',
                },
                {
                    algorithm: 'RS256',
                },
            );

            return {
                accessToken: newAccessToken,
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) {
                throw error;
            }

            throw new UnauthorizedException('Invalid or expired refresh token');
        }
    }
}
