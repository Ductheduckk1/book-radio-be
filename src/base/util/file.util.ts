import * as fs from 'fs';
import path from 'path';
import stream from 'stream';

import sharp, {
  AvailableFormatInfo,
  AvifOptions,
  FormatEnum,
  GifOptions,
  HeifOptions,
  Jp2Options,
  JpegOptions,
  JxlOptions,
  OutputOptions,
  PngOptions,
  ResizeOptions,
  TiffOptions,
  WebpOptions,
} from 'sharp';
import { Response } from 'express';

import * as HttpExc from '@base/api/exception';

export const isValidFileExt = (mimetype: string, regExp: RegExp) => {
  return mimetype.match(regExp);
};

export const changeFileExt = (originalname: string, ext: string): string => {
  const { name } = path.parse(originalname);
  return [name, ext].join('.');
};

export function responseFile(filePath: string, fileName: string, res: Response) {
  if (!fs.existsSync(filePath)) throw new HttpExc.NotFound({ errorCode: 'FILE_NOT_FOUND' });
  const file = fs.createReadStream(filePath);
  res.set({
    'Content-Type': 'attachment',
    'Content-Disposition': `attachment; filename="${fileName}";`,
    'X-File-Name': `${fileName}`,
  });
  file.pipe(res);
}

export function streamFile(stream: stream.Readable, filePath: string, res: Response) {
  const fileName = path.basename(filePath);
  res.set({
    'Content-Type': 'attachment',
    'Content-Disposition': `attachment; filename="${fileName}";`,
    'X-File-Name': `${fileName}`,
  });

  stream.on('error', (error: Error) => {
    console.warn(error);
    res.status(404).send('File error');
  });

  stream.pipe(res);
}

export async function streamToBuffer(stream: stream.Readable): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

export type InputResize =
  | Buffer
  | ArrayBuffer
  | Uint8Array
  | Uint8ClampedArray
  | Int8Array
  | Uint16Array
  | Int16Array
  | Uint32Array
  | Int32Array
  | Float32Array
  | Float64Array
  | string;

export type FormatOptionsResize =
  | OutputOptions
  | JpegOptions
  | PngOptions
  | WebpOptions
  | AvifOptions
  | HeifOptions
  | JxlOptions
  | GifOptions
  | Jp2Options
  | TiffOptions;

export type FormatResize = keyof FormatEnum | AvailableFormatInfo;

export type WidthOrOptionsResize = number | ResizeOptions;

export type OptionsResize = {
  format?: FormatResize;
  formatOptions?: FormatOptionsResize;
  widthOrOptions?: WidthOrOptionsResize;
};

export async function resizeFileImage(input: InputResize, options?: OptionsResize) {
  const transformer = sharp(input);
  const metadata = await transformer.metadata();
  transformer.toFormat(options.format || metadata.format, options.formatOptions);
  transformer.resize(options.widthOrOptions);
  return transformer.toBuffer();
}
