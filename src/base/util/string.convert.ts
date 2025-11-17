import _ from 'lodash';

export function unidecode(str: string) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

export function slugify(str: string): string {
  return _.snakeCase(unidecode(str.trim().toLowerCase()));
}
