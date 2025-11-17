import { Injectable } from '@nestjs/common';
import axios from 'axios';

import * as httpExc from '@base/api/exception';
import { MailService } from '@base/mail/mail.service';
import { OtpService } from '@base/otp/otp.service';

import { SendOtpDto, LoginGoogleBodyDto, VerifyOtpDto } from '@modules/auth/dtos/auth.dto';
import { UserEntity } from '@modules/users/entities/user.entity';
import { UserService } from '@modules/auth/services/user.service';
import { LoginSessionService } from '@modules/auth/services/login-session.service';
import { LoginSessionEntity } from '@modules/users/entities/login-session.entity';
import { JwtAuthService } from '@modules/auth/services/jwt.service';

import { config } from '@config';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtAuthService: JwtAuthService,
    // private readonly firebaseService: FirebaseService,
    private readonly loginSessionService: LoginSessionService,
    private readonly mailService: MailService,
    private readonly otpService: OtpService,
  ) {}

  // AUTH
  // async loginFirebase(dto: LoginFirebaseBodyDto): Promise<LoginResponse> {
  //   const registerDto = await this.firebaseService.verifyIdToken(dto);
  //   const user = await this.userService.getUserActive({ email: registerDto.email });
  //
  //   if (!user) throw new BadRequest({ errorCode: 'AUTH.USER_NOT_FOUND' });
  //
  //   const { loginResponse } = await this.getToken(user);
  //
  //   return loginResponse;
  // }

  async sendOtp(data: SendOtpDto) {
    const otp = await this.otpService.generateOTP('secret');
    this.userService.saveOtp(data.email, otp, 300);
    this.mailService.sendMail(data.email, 'Auth OTP', `Your OTP is: ${otp}`);
    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(data: VerifyOtpDto) {
    const user = await this.userService.findOneBy({
      email: data.email,
    });

    const ok = await this.userService.verifyOtp(data.email, data.otp);
    if (!ok) {
      throw new httpExc.BadRequest({ errorCode: 'AUTH.OTP_INVALID' });
    }
    if (user) {
      return {
        ...(await this.getToken(user)),
        isNewUser: false,
      };
    }

    const userResult = await this.userService.create({
      ...data,
    });

    return {
      ...(await this.getToken(userResult)),
      isNewUser: true,
    };
  }

  async loginGoogle(data: LoginGoogleBodyDto) {
    const url = 'https://oauth2.googleapis.com/token';
    try {
      const response = await axios.post(url, {
        code: data.code,
        client_id: config.GOOGLE_CONFIG.clientId,
        client_secret: config.GOOGLE_CONFIG.clientSecret,
        redirect_uri: config.GOOGLE_CONFIG.callbackURL,
        grant_type: 'authorization_code',
      });

      const tokenValidation = await axios.get(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${response.data.id_token}`,
      );
      if (tokenValidation.data.aud !== config.GOOGLE_CONFIG.clientId) {
        throw new httpExc.BadRequest({ errorCode: 'AUTH.TOKEN_INVALID' });
      }

      const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${response?.data?.access_token}`,
        },
      });
      const user = await this.userService.getUserActive({ email: userResponse?.data?.email });
      if (!user) {
        throw new httpExc.BadRequest({ errorCode: 'AUTH.USER_NOT_FOUND' });
      }

      const { loginResponse } = await this.getToken(user);

      return {
        user,
        accessToken: response.data.access_token,
        expireIn: response.data.expires_in,
        refreshToken: response.data.refresh_token,
        scope: response.data.scope,
        isConfirm: userResponse.data.verified_email,
        typeToken: response.data.token_type,
        idToken: loginResponse.accessToken,
        refreshIdToken: loginResponse.refreshToken,
        dataProfile: {
          _id: userResponse.data.id,
          email: userResponse.data.email,
          fullName: userResponse.data.name,
          givenName: userResponse.data.given_name,
          avatar: userResponse.data.picture,
        },
      };
    } catch (error) {
      throw new httpExc.BadRequest({
        errorCode: 'AUTH.GET_TOKEN_FAILED_OR_USER_NOT_FOUND',
        message: error.response.data || 'User not exist',
      });
    }
  }

  async logoutEverywhere(user: UserEntity) {
    void this.userService.delCacheOne(user.email);
    await user.refreshAuthVersion(true);
    await this.loginSessionService.deleteBy({ userId: user.id });
  }

  async logoutOnce(user: UserEntity) {
    await this.loginSessionService.deleteById(user.jwt.jti);
  }

  // TOKEN
  async refreshToken(session: LoginSessionEntity) {
    await session.refreshAuthVersion(true);
    return (await this.getToken(session.user, session)).loginResponse;
  }

  async getToken(user: UserEntity, oldSession?: LoginSessionEntity) {
    const session =
      oldSession ?? (await this.loginSessionService.create({ userId: user.id, authVersion: 1 }));
    const accessToken = this.jwtAuthService.createAccessToken(user, session.id);
    const refreshToken = this.jwtAuthService.createRefreshToken(
      user,
      session.id,
      session.authVersion,
    );

    return {
      loginResponse: {
        accessToken,
        refreshToken,
        user,
      },
      session,
    };
  }
}
