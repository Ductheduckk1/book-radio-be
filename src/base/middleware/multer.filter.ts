import { ArgumentsHost, HttpStatus } from '@nestjs/common';

import { HttpExceptionFilter } from '@base/middleware';
import * as HttpExc from '@base/api/exception/exception.resolver';
import { BadRequest } from '@base/api/exception/exception.resolver';

export class MulterErrorFilter extends HttpExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    if (exception.getStatus() === HttpStatus.PAYLOAD_TOO_LARGE) {
      const payloadTooLargeExc = new HttpExc.PayloadTooLarge({
        errorCode: 'UPLOAD.PAYLOAD_TOO_LARGE',
      });
      super.catch(payloadTooLargeExc, host);
    } else super.catch(exception, host);
  }
}

export const requireFile = (file: Express.Multer.File, alias: string) => {
  if (!file) throw new BadRequest({ errorCode: alias + '.FILE_REQUIRED' });
};
