import { UserEntity } from '@modules/users/entities/user.entity';

export class LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserEntity;
}
