import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UserRepo } from './UserRepo';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { RolesGuard } from '../common/guards/roles/roles.guard';
@Module({
    imports: [
        MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])
    ],
    exports: [MongooseModule, UserRepo, UsersService],
    providers: [UserRepo, UsersService, RolesGuard],
    controllers: [UsersController]

})
export class UsersModule { }
