import { Controller, Get, Patch, Param, Request, UseGuards, Body, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGaurd } from '../auth/gaurds/jwt-AuthGaurds';
import { Roles } from '../common/decorators/roles/roles.decorator';
import { Role } from '../common/Enums/role.enum';
import { updateUserDto } from './DTOs/updateUser.dto';
import { RolesGuard } from '../common/guards/roles/roles.guard';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, } from '@nestjs/swagger';
@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGaurd, RolesGuard)
export class UsersController {
    constructor(private readonly UserService: UsersService) { }

    @Get('my-profile')
    @ApiOperation({ summary: 'Get the authenticated user profile' })
    @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async getProfile(@Request() req: any) {
        return this.UserService.GetProfile(req.user.userId);
    }

    @Patch('update-profile')
    @ApiOperation({ summary: 'Update the authenticated user profile' })
    @ApiResponse({ status: 200, description: 'Profile updated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid input data' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async updateProfile(@Request() req: any, @Body() data: updateUserDto,) {
        return this.UserService.updateUser(req.user.userId, data);
    }

    @Roles(Role.ADMIN)
    @Get()
    @ApiOperation({ summary: 'Get all users (Admin only)' })
    @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
    async getAll(@Query('page') page: number = 1,) {
        return this.UserService.findAllUsers(Number(page));
    }

    @Roles(Role.ADMIN)
    @Get(':id')
    @ApiOperation({ summary: 'Get a user by ID (Admin only)' })
    @ApiParam({ name: 'id', example: '6b058069ed21e20a5e5e4481' })
    @ApiResponse({ status: 200, description: 'User retrieved successfully' })
    @ApiResponse({ status: 404, description: 'User not found' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
    findById(@Param('id') id: string) {
        return this.UserService.findUserById(id);
    }

    @Roles(Role.ADMIN)
    @Patch(':id/status')
    @ApiOperation({ summary: 'Activate or deactivate a user (Admin only)' })
    @ApiParam({ name: 'id', example: '6b058069ed21e20a5e5e4481' })
    @ApiResponse({ status: 200, description: 'User status updated successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
    @ApiResponse({ status: 404, description: 'User not found' })
    updateUserStatus(@Param('id') id: string, @Body('isActive') isActive: boolean,) {
        return this.UserService.updateUserStatus(id, isActive);
    }
}
