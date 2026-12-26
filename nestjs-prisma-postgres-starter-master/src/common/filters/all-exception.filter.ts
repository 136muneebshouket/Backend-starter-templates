import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Response, Request } from 'express';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Ignore favicon requests - this is normal browser behavior
    if (request.url === '/favicon.ico') {
      response.status(204).end();
      return;
    }

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';
    let error = 'Error';

    // Check if exception has a status property
    if (
      typeof exception === 'object' &&
      exception !== null &&
      'status' in exception &&
      typeof exception.status === 'number'
    ) {
      statusCode = exception.status;
    }

    // Handle NestJS HttpException
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') message = res;
      else if (typeof res === 'object' && res['message']) {
        const resMessage = res['message'] as string | string[];
        message = Array.isArray(resMessage)
          ? resMessage.join(', ')
          : String(resMessage);
      }
      error = exception.name;
    }

    // Handle raw RPC error objects from microservices
    // When using firstValueFrom() without catchError, RPC errors arrive as plain objects: { statusCode, message, error }
    else if (
      typeof exception === 'object' &&
      exception !== null &&
      'statusCode' in exception &&
      'message' in exception
    ) {
      const rpcErr = exception as Record<string, any>;
      // console.log(rpcErr)
      statusCode = rpcErr.statusCode || statusCode;
      message = rpcErr.message || message;
      error = rpcErr.error || 'MicroserviceError';
    }

    // Generic JS Error
    else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
    }

    // Only log server errors (5xx) as errors, client errors (4xx) as warnings
    if (statusCode >= 500) {
      this.logger.error('Unhandled exception', {
        context: 'AllExceptionsFilter',
        statusCode,
        path: request.url,
        method: request.method,
        exception:
          exception instanceof Error ? exception.message : String(exception),
        stack: exception instanceof Error ? exception.stack : undefined,
      });
    } else {
      this.logger.warn('Client error', {
        context: 'AllExceptionsFilter',
        statusCode,
        message,
        path: request.url,
        method: request.method,
      });
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
      stack:
        process.env.NODE_ENV === 'development' && exception instanceof Error
          ? exception.stack
          : null,
    });
  }
}
