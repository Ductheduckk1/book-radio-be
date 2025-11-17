import { IsNotEmpty, IsString } from 'class-validator';
import { IntersectionType, PickType } from '@nestjs/swagger';

import { EmailUserDto, RegisterUserDto } from '@modules/users/dtos/user.dto';

export class AuthDto {
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}

export class LoginFirebaseBodyDto {
  @IsNotEmpty()
  @IsString()
  idToken: string;
}

export class LoginGoogleBodyDto {
  @IsNotEmpty()
  @IsString()
  code: string;
}

export class LoginFirebaseDto extends IntersectionType(
  EmailUserDto,
  PickType(RegisterUserDto, ['avatar', 'fullName']),
) {}

export class SendOtpDto {
  @IsNotEmpty()
  @IsString()
  email: string;
}

export class VerifyOtpDto {
  @IsNotEmpty()
  @IsString()
  email: string;

  @IsNotEmpty()
  @IsString()
  otp: string;
}
