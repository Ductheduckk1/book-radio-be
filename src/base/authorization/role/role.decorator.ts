import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiForbiddenResponse } from '@nestjs/swagger/dist/decorators/api-response.decorator';

import { Role } from '@base/authorization';

/**
 * Assign access role according to the user's role at the controller
 * Applies to both classes and functions
 * Roles in function will override (ignore) Roles of class
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[] | Role[][]) => {
  return applyDecorators(
    SetMetadata(ROLES_KEY, roles.flat()),
    ApiForbiddenResponse({
      description: 'Access role: ' + (roles.length ? roles.flat().toString() : 'Block all'),
    }),
  );
};
