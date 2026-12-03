import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '../generated/prisma/client';
import { toIsoSeconds } from './date';

const reasonPhrases: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
};

/** Convierte toda respuesta no 2xx en la forma de error única del contrato. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    const { statusCode, message } = this.resolve(exception, request);

    response.status(statusCode).json({
      statusCode,
      error: reasonPhrases[statusCode] ?? HttpStatus[statusCode] ?? 'Error',
      message,
      path: request.path,
      timestamp: toIsoSeconds(new Date()),
    });
  }

  private resolve(
    exception: unknown,
    request: Request,
  ): { statusCode: number; message: string[] } {
    if (
      exception instanceof HttpException &&
      exception.getStatus() < HttpStatus.INTERNAL_SERVER_ERROR
    ) {
      return {
        statusCode: exception.getStatus(),
        message: this.messagesOf(exception),
      };
    }
    if (
      exception instanceof Prisma.PrismaClientKnownRequestError &&
      exception.code === 'P2002'
    ) {
      return { statusCode: 409, message: ['upcCode ya existe'] };
    }
    this.logger.error(
      `${request.method} ${request.path}`,
      exception instanceof Error ? exception.stack : String(exception),
    );
    return { statusCode: 500, message: ['Error interno del servidor.'] };
  }

  private messagesOf(exception: HttpException): string[] {
    if (exception.cause instanceof SyntaxError) {
      return ['El cuerpo de la petición no es un JSON válido.'];
    }
    const body = exception.getResponse();
    const raw =
      typeof body === 'object' && body !== null && 'message' in body
        ? (body as { message: unknown }).message
        : body;
    const messages = (Array.isArray(raw) ? raw : [raw]).map(String);
    if (
      exception.getStatus() === HttpStatus.NOT_FOUND &&
      messages.some((message) => message.startsWith('Cannot '))
    ) {
      return ['La ruta no existe.'];
    }
    return messages;
  }
}
