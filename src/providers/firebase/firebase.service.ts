import { Injectable } from '@nestjs/common';
import { getApp, App } from 'firebase-admin/app';
import { isInstance, validateOrReject } from 'class-validator';
import { plainToClass } from 'class-transformer';
import * as firebase from 'firebase-admin';

import * as httpExc from '@base/api/exception';
import { Logger, LoggingService } from '@base/logging';

import { LoginFirebaseBodyDto, LoginFirebaseDto } from '@modules/auth/dtos/auth.dto';

import { ConfigService } from '@config';

@Injectable()
export class FirebaseService {
  private readonly logger: Logger = this.loggingService.getLogger(FirebaseService.name);

  constructor(
    private readonly loggingService: LoggingService,
    private readonly configService: ConfigService,
  ) {
    firebase.initializeApp({
      credential: firebase.credential.cert(this.configService.FIREBASE_CONFIG),
    });
  }

  async verifyIdToken(loginFireBaseAuthDto: LoginFirebaseBodyDto): Promise<LoginFirebaseDto> {
    try {
      const otherApp: App = getApp();
      const decoded: firebase.auth.DecodedIdToken = await firebase
        .auth(otherApp)
        .verifyIdToken(loginFireBaseAuthDto.idToken);
      if (!decoded) throw new httpExc.Unauthorized({ errorCode: 'AUTH.FIREBASE_EXP' });

      if (!decoded.email) {
        const user = await firebase.auth(otherApp).getUser(decoded.uid);
        decoded.email = user.email ?? user.providerData[0].email ?? decoded.uid + '@firebase.com';
      }
      if (!decoded.email) throw new httpExc.Unauthorized({ errorCode: 'AUTH.FIREBASE_EMAIL_NULL' });

      const registerDto = {
        email: decoded.email,
        avatar: decoded.picture,
        fullName: decoded.name,
      };
      await validateOrReject(plainToClass(LoginFirebaseDto, registerDto), {
        whitelist: true,
        forbidNonWhitelisted: true,
      });

      return registerDto;
    } catch (e) {
      this.logger.warn(e);
      if (isInstance(e, httpExc.Unauthorized)) throw e;
      throw new httpExc.Unauthorized({ errorCode: 'AUTH.FIREBASE_EXP' });
    }
  }
}
