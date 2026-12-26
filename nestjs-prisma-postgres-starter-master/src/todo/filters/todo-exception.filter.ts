// todo-service/src/filters/todo-exception.filter.ts
import {
  Catch,
  ArgumentsHost,
} from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';
import { Observable, throwError } from 'rxjs';

@Catch() // Catch ALL exceptions in this service
export class TodoServiceExceptionFilter extends BaseRpcExceptionFilter {
  catch(exception: any, host: ArgumentsHost): Observable<any> {
    // Log the raw exception in the microservice terminal
    // console.log(exception)
    console.error('[TodoExceptionFilter] Caught:', exception);

    // If it's already an RpcException, let it pass through with its original payload
    if (exception instanceof RpcException) {
      return super.catch(exception, host);
    }

    // Detect Prisma/ORM errors (they have a `code` like P2002, P2025, etc.)
    let statusCode = 500;
    let errorType = exception?.name || 'UnhandledException';
    let message = exception?.message || 'Internal Server Error';

    if (exception?.code?.startsWith?.('P')) {
      // Prisma error codes
      statusCode = exception.code === 'P2025' ? 404 : 400; // P2025 = not found, others = bad request
      errorType = 'DatabaseError';
      message = exception.meta?.cause || exception.message;
    }

    // For any non-RPC error (plain Error, TypeError, DB errors, etc.)
    // Wrap it as RpcException so it propagates properly to the API gateway
    const wrapped = new RpcException({
      statusCode,
      message,
      error: errorType,
    });

    return throwError(() => wrapped.getError());
  }
}