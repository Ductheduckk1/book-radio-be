import { Readable } from 'stream';

export class MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  stream: Readable;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

export class BaseStats {
  time?: string;
  month?: number;
  day?: number;
  year?: number;
  week?: number;
}
