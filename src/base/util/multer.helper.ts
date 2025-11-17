import * as fs from 'fs';
import * as path from 'path';

import { Request } from 'express';
import { MulterModuleOptions } from '@nestjs/platform-express/multer/interfaces/files-upload-module.interface';

import * as HttpExc from '@base/api/exception/exception.resolver';
import { slugify } from '@base/util/string.convert';
import { randomAlphabet } from '@base/util/functions';
import { mergeRegex } from '@base/util/data-type';

import { config } from '@config';

export const UPLOAD_IMG_EXTNAME = /(jpg|jpeg|png|gif|bmp|tif|tiff|ico|svg)$/isu;
export const UPLOAD_PDF_EXTNAME = /(pdf|html|xml)$/isu;
export const UPLOAD_EXCEL_EXTNAME = /(excel|csv|sheet|xls)$/isu;
export const UPLOAD_MS_OFFICE_EXTNAME =
  /(excel|sheet|xls|powerpoint|presentation|word|document)$/isu;
export const UPLOAD_COMMON_EXTNAME = /(plain|rft|text|calendar)$/isu;
export const UPLOAD_ZIP_EXTNAME = /(gzip|rar|tar|7z)$/isu;
export const UPLOAD_MEDIA_EXTNAME = /(mp4|mpeg|video|mp2t|webm|wav|3gpp)$/isu;
export const UPLOAD_ALL_EXTNAME = mergeRegex(
  UPLOAD_IMG_EXTNAME,
  UPLOAD_PDF_EXTNAME,
  UPLOAD_EXCEL_EXTNAME,
  UPLOAD_MS_OFFICE_EXTNAME,
  UPLOAD_COMMON_EXTNAME,
  UPLOAD_ZIP_EXTNAME,
  UPLOAD_MEDIA_EXTNAME,
);

export const fileFilter =
  (mimetypes: RegExp = UPLOAD_IMG_EXTNAME) =>
  (req: Request, file: Express.Multer.File, callback) => {
    if (!file.mimetype.match(mimetypes)) {
      return callback(new HttpExc.BadRequest({ errorCode: 'UPLOAD.IN_CORRECT_FORMAT' }), false);
    }
    callback(null, true);
  };

export const readFile = (filePath) => {
  return fs.readFileSync(filePath);
};

export const uniqueFileName = (originalname) => {
  const { name, ext } = path.parse(originalname);
  return [new Date().getTime(), randomAlphabet(8), slugify(name)].join('-') + ext;
};

export const editFileName = (req: Request, file: Express.Multer.File, callback) => {
  callback(null, uniqueFileName(file.originalname));
};

export const multerConfig = (options?: MulterModuleOptions) => ({
  limits: {
    fileSize: config.UPLOAD_LIMIT,
  },
  fileFilter: fileFilter(UPLOAD_IMG_EXTNAME),
  ...options,
});

export const multerConfigExtFilter = (regExp: RegExp) =>
  multerConfig({ fileFilter: fileFilter(regExp) });
