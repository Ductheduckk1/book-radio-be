import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import * as HttpExc from '@base/api/exception';
import { RoleGroup } from '@base/authorization/role/role.enum';
import { PERMISSIONS_KEY } from '@base/authorization/role/permissions.decorator';
import { ROLES_KEY } from '@base/authorization';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const perms: string[] = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles?.length) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (user.role === RoleGroup.SUPER_ADMIN) return true;

    if (!RoleGuard.matchRoles(roles, user?.role))
      throw new HttpExc.Forbidden({
        errorCode: 'ROLE.INSUFFICIENT_AUTHORITY',
      });
    return true;
  }

  private static matchRoles(roles: Array<any>, userRole: string) {
    return roles.some((role) => role === userRole);
  }
}
