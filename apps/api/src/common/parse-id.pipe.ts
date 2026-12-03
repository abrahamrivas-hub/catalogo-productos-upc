import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const maxInt4 = 2_147_483_647;

/** Convierte `:id` en entero positivo de PostgreSQL o responde 400. */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = /^\d+$/.test(value) ? Number(value) : NaN;
    if (!Number.isInteger(id) || id < 1 || id > maxInt4) {
      throw new BadRequestException('id debe ser un número entero positivo');
    }
    return id;
  }
}
