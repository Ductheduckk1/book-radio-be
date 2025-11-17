const AUTH = {
  UNAUTHORIZED: 'AUTH000101',
  REQUIRE_LOGIN: 'AUTH000102',
};
const USER = {};

export const ERROR_CODES = {
  AUTH,
  USER,
};
export const ERROR_MESSAGES: Record<string, string> = {
  [AUTH.UNAUTHORIZED]: 'Unauthorized account',
  [AUTH.REQUIRE_LOGIN]: 'Required login',
};
