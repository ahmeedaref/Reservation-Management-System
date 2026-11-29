import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../decorators/roles/roles.decorator';
import { Role } from '../../Enums/role.enum';
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) { }
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const RequiredRoles = this.reflector.getAllAndOverride<Role[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    )
    if (!RequiredRoles || RequiredRoles.length === 0) {
      return true;
    }// means that not every endpoint necessarily requires a specific role
    const request = context.switchToHttp().getRequest();
    const user = request.user

    return RequiredRoles.includes(user.role);
  }
}
