import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import type { Request, Response } from "express";

import { Catch, HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";

import { AppError, ERROR_CODES, type ErrorCode } from "./errors";
import { REQUEST_ID_HEADER } from "./request-log.middleware";

/** Framework-raised HTTP errors (routing, multer, throttler) mapped onto our codes. */
const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.VALIDATION_FAILED,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.AUTH_UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.AUTH_FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.ROUTE_NOT_FOUND,
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: ERROR_CODES.FILE_TYPE_NOT_ALLOWED,
  [HttpStatus.TOO_MANY_REQUESTS]: ERROR_CODES.RATE_LIMITED,
};

interface ErrorBody {
  status: number;
  code: ErrorCode;
  message: string;
}

/** One response shape for every failure: `{ error: { code, message } }`. */
@Injectable()
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const requestId =
      typeof response.getHeader === "function" ? response.getHeader(REQUEST_ID_HEADER) : undefined;
    const request = typeof http.getRequest === "function" ? http.getRequest<Request>() : undefined;
    const { status, code, message } = this.toErrorBody(exception, requestId, request?.path);

    response.status(status).json({ error: { code, message } });
  }

  private toErrorBody(exception: unknown, requestId: unknown, path: string | undefined): ErrorBody {
    if (exception instanceof AppError) {
      return { status: exception.status, code: exception.code, message: exception.message };
    }

    if (exception instanceof HttpException && exception.getStatus() < 500) {
      return fromHttpException(exception, path);
    }

    const id = typeof requestId === "string" ? ` id=${requestId}` : "";
    this.logger.error(
      `Unhandled exception${id}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ERROR_CODES.INTERNAL_ERROR,
      message: "Unexpected error",
    };
  }
}

function fromHttpException(exception: HttpException, path: string | undefined): ErrorBody {
  const status = exception.getStatus();

  if (status === HttpStatus.NOT_FOUND) {
    return { status, code: ERROR_CODES.ROUTE_NOT_FOUND, message: "Route not found" };
  }

  if (status === HttpStatus.TOO_MANY_REQUESTS) {
    return {
      status,
      code: ERROR_CODES.RATE_LIMITED,
      message: "Too many attempts, try again later",
    };
  }

  if (status === HttpStatus.PAYLOAD_TOO_LARGE) {
    return payloadTooLarge(path);
  }

  return {
    status,
    code: CODE_BY_STATUS[status] ?? ERROR_CODES.REQUEST_REJECTED,
    message: extractMessage(exception),
  };
}

/** 413 is FILE_TOO_LARGE only on the upload route; a JSON body limit is a generic rejection. */
function payloadTooLarge(path: string | undefined): ErrorBody {
  return {
    status: HttpStatus.PAYLOAD_TOO_LARGE,
    code: path?.includes("/files") ? ERROR_CODES.FILE_TOO_LARGE : ERROR_CODES.REQUEST_REJECTED,
    message: "Payload too large",
  };
}

function extractMessage(exception: HttpException): string {
  const body = exception.getResponse();
  const message =
    typeof body === "object" && body !== null && "message" in body
      ? body.message
      : exception.message;

  return Array.isArray(message) ? message.join("; ") : String(message);
}
