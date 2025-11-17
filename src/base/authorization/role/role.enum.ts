export enum Role {
  SUPER_ADMIN,
  ADMIN,
  USER,
}

export const RoleGroup = {
  ...Role,
  Admins: [Role.SUPER_ADMIN, Role.ADMIN],
};
