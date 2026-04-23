import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    console.error('🔥 Exception caught:', exception);

    if (exception instanceof HttpException) {
      if (exception.constructor.name === 'ThrottlerException') {
        status = 429;
        message = 'Too many requests, please try again later';
      }
      status = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const res: any = exceptionResponse;
        message = Array.isArray(res.message)
          ? res.message.join(', ')
          : res.message || message;
      }
    }

    response.status(status).json({
      success: false,
      message,
      statusCode: status,
    });
  }
}
