import _ from 'lodash';

import { unidecode } from '@base/util/string.convert';

import { AttachmentDriver } from '@modules/attachments/enums/attachment.enum';

import { config } from '@config';

const defaultImage = () => 'https://source.unsplash.com/random/512x512?flower';

export function uploadUrl(filePath: string | null, driver?: AttachmentDriver) {
  switch (driver) {
    default:
      return /http/.test(filePath ?? '')
        ? filePath.replace(/\\/g, '/')
        : (filePath && [config.HOST, filePath.replace(/\\/g, '/')].join('/')) || null;
  }
}

export function imageUrl(filePath?: string | null, driver?: AttachmentDriver) {
  return (filePath && uploadUrl(filePath, driver)) || defaultImage();
}

interface ImageOptions {
  size?: number;
  fontSize?: number;
  length?: number;
  name?: string;
  rounded?: boolean;
  bold?: boolean;
  background?: string;
  color?: string;
  uppercase?: boolean;
  format?: string;
  filePath?: string;
}

const colors = [
  '5e35b1',
  '512da8',
  '4527a0',
  '311b92',
  '8e24aa',
  '7b1fa2',
  '6a1b9a',
  '4a148c',
  '3949ab',
  '303f9f',
  '283593',
  '1a237e',
  '1e88e5',
  '1976d2',
  '1565c0',
  '0d47a1',
  '039be5',
  '0288d1',
  '0277bd',
  '01579b',
  '00acc1',
  '0097a7',
  '00838f',
  '006064',
  '00897b',
  '00796b',
  '00695c',
  '004d40',
  '43a047',
  '388e3c',
  '2e7d32',
  '1b5e20',
  '7cb342',
  '689f38',
  '558b2f',
  '33691e',
  'c0ca33',
  'afb42b',
  '9e9d24',
  '827717',
  'fdd835',
  'fbc02d',
  'f9a825',
  'f57f17',
  'ffb300',
  'ffa000',
  'ff8f00',
  'ff6f00',
  'fb8c00',
  'f57c00',
  'ef6c00',
  'e65100',
  'f4511e',
  'e64a19',
  'd84315',
  'bf360c',
  '6d4c41',
  '5d4037',
  '4e342e',
  '3e2723',
  '546e7a',
  '455a64',
  '37474f',
  '263238',
  'F44336',
  'E53935',
  'D32F2F',
  'C62828',
  'B71C1C',
  'D81B60',
  'C2185B',
  'AD1457',
  '880E4F',
];
const defaultOptions = {
  size: 256,
  fontSize: 0.5,
  length: 2,
  name: config.SR.PRODUCT_NAME,
  rounded: false,
  bold: false,
  background: 'random',
  color: 'FFFFFF',
  uppercase: true,
  format: 'png',
};

/**
 * Generates and returns a dynamically created image URL using the provided options.
 * @param options - Options for generating the image.
 * @returns The generated image URL or a URL to a dynamic image generation service (if filePath is provided).
 */
export function generateImage(options: ImageOptions = {}) {
  /**
   * @typedef {Object} ImageOptions
   * @property {number} size - Avatar image size in pixels. Between: 16 and 512. Default: 64.
   * @property {number} fontSize - Font size in percentage of size. Between 0.1 and 1. Default: 0.5
   * @property {number} length - Length of the generated initials. Default: 2.
   * @property {string} name - The name used to generate initials. You can specify the initials yourself as well. Default: John Doe.
   * @property {boolean} rounded - Boolean specifying if the returned image should be a circle. Default: false.
   * @property {boolean} bold - Boolean specifying if the returned letters should use a bold font. Default: false.
   * @property {string} background - Hex color for the image background, without the hash (#). Default: f0e9e9.
   * @property {string} color - Hex color for the font, without the hash (#). Default: 8b5d5d.
   * @property {boolean} uppercase - Decide if the API should uppercase the name/initials. Default: true
   * @property {string} format - Decide if the API should return SVG or PNG. Default: svg
   */
  const opt = Object.assign({}, defaultOptions, options);
  options.name && (opt.name = unidecode(options.name));
  opt.background =
    colors[Math.round(_.sumBy(opt.name, (char) => char.charCodeAt(0)) % colors.length)];
  return options.filePath
    ? uploadUrl(options.filePath)
    : `https://ui-avatars.com/api/?${new URLSearchParams(_.omit<any>(opt, 'filePath'))}`;
}
