import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

function messages(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => {
    const constraints = Object.entries(error.constraints ?? {}).map(
      ([key, text]) =>
        key === 'whitelistValidation'
          ? `${error.property} no está permitido`
          : text,
    );
    return [...constraints, ...messages(error.children ?? [])];
  });
}

/** ValidationPipe global: lista blanca estricta y un mensaje en español por campo. */
export function createValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    stopAtFirstError: true,
    exceptionFactory: (errors) =>
      new BadRequestException([...new Set(messages(errors))]),
  });
}
