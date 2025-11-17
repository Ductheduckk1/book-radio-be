import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';

import { JwtAuthService } from '@modules/auth/services/jwt.service';
import { IJwtPayload } from '@modules/auth/interfaces/jwt.interface';

import { ConfigService } from '@config';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh-token') {
  constructor(private config: ConfigService, private jwtAuthService: JwtAuthService) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      secretOrKey: config.REFRESH_SECRET,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: IJwtPayload) {
    return this.jwtAuthService.authRefreshToken(payload);
  }
}
