import { Post, Body, Controller, UseGuards } from '@nestjs/common';

import { ApiOperation, ApiTags, ApiTagsAndBearer } from '@base/swagger';

import { AuthDto, SendOtpDto, LoginGoogleBodyDto, VerifyOtpDto } from '@modules/auth/dtos/auth.dto';
import { JwtAuthGuard, SkipAuth, UserAuth } from '@modules/auth';
import { AuthService } from '@modules/auth/services/auth.service';
import { UserEntity } from '@modules/users/entities/user.entity';
import { LoginResponse } from '@modules/auth/interfaces/jwt.class';
import { JwtRefreshGuard } from '@modules/auth/common/jwt-refresh.guard';
import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';

@SkipAuth()
@ApiTags('Authenticator')
@Controller('auth')
export class AuthPublicController {
  constructor(private readonly authService: AuthService) {}

  // AUTH
  // @Post('login-firebase')
  // @ApiOperation({ summary: 'Đăng nhập từ mạng xã hội (firebase)' })
  // async loginFirebase(@Body() body: LoginFirebaseBodyDto): Promise<LoginResponse> {
  //   return await this.authService.loginFirebase(body);
  // }

  @Post('send-otp')
  @ApiOperation({ summary: 'Gửi otp request để đăng ký hoặc đăng nhập' })
  async register(@Body() body: SendOtpDto) {
    return this.authService.sendOtp(body);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Đăng nhập/đăng ý' })
  async login(@Body() body: VerifyOtpDto) {
    return this.authService.verifyOtp(body);
  }

  @Post('google')
  async loginGoogle(@Body() body: LoginGoogleBodyDto) {
    return this.authService.loginGoogle(body);
  }

  // TOKEN
  @UseGuards(JwtRefreshGuard)
  @ApiOperation({ summary: 'Refresh access token' })
  @Post('refresh-token')
  async refreshToken(
    @Body() refreshTokenDto: AuthDto,
    @UserAuth() session: LoginSessionEntity,
  ): Promise<LoginResponse> {
    return this.authService.refreshToken(session);
  }
}

@UseGuards(JwtAuthGuard)
@ApiTagsAndBearer('Authenticator')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Logout all devices' })
  @Post('logout')
  async logoutEverywhere(@UserAuth() user: UserEntity) {
    return this.authService.logoutEverywhere(user);
  }

  @ApiOperation({ summary: 'Logout current device' })
  @Post('logout-once')
  async logoutOnce(@UserAuth() user: UserEntity) {
    return this.authService.logoutOnce(user);
  }
}
