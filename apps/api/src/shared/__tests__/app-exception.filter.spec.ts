import type { ArgumentsHost } from "@nestjs/common";

import {
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
} from "@nestjs/common";
import { ThrottlerException } from "@nestjs/throttler";
import { describe, expect, it, vi } from "vitest";

import { AppExceptionFilter } from "../app-exception.filter";
import { AppError, ERROR_CODES } from "../errors";

function respond(exception: unknown, path = "/api/v1/files"): { status: number; body: unknown } {
  const captured = { status: 0, body: undefined as unknown };
  const response = {
    getHeader: () => undefined,
    status(code: number) {
      captured.status = code;
      return response;
    },
    json(body: unknown) {
      captured.body = body;
    },
  };
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => ({ path }),
    }),
  } as unknown as ArgumentsHost;

  new AppExceptionFilter().catch(exception, host);

  return captured;
}

describe("AppExceptionFilter", () => {
  vi.spyOn(Logger.prototype, "error").mockImplementation(() => undefined);

  it("passes an AppError through unchanged", () => {
    expect(respond(new AppError(ERROR_CODES.USER_NOT_FOUND, "User not found", 404))).toEqual({
      status: 404,
      body: { error: { code: "USER_NOT_FOUND", message: "User not found" } },
    });
  });

  it("hides the framework message of an unknown route", () => {
    expect(respond(new NotFoundException("Cannot GET /api/v1/nope"))).toEqual({
      status: 404,
      body: { error: { code: "ROUTE_NOT_FOUND", message: "Route not found" } },
    });
  });

  it.each([
    [new PayloadTooLargeException("File too large"), 413, "FILE_TOO_LARGE"],
    [new HttpException("gone", HttpStatus.GONE), 410, "REQUEST_REJECTED"],
  ])("maps framework status %#", (exception, status, code) => {
    expect(respond(exception)).toMatchObject({ status, body: { error: { code } } });
  });

  it("does not call a JSON body limit a file error", () => {
    expect(
      respond(new PayloadTooLargeException("request entity too large"), "/api/v1/auth/login"),
    ).toMatchObject({ status: 413, body: { error: { code: "REQUEST_REJECTED" } } });
  });

  it("replaces the throttler's message with a user-facing one", () => {
    expect(respond(new ThrottlerException())).toEqual({
      status: 429,
      body: { error: { code: "RATE_LIMITED", message: "Too many attempts, try again later" } },
    });
  });

  it("never leaks the message of an unexpected or 5xx error", () => {
    for (const exception of [new Error("db password wrong"), new HttpException("upstream", 503)]) {
      expect(respond(exception)).toEqual({
        status: 500,
        body: { error: { code: "INTERNAL_ERROR", message: "Unexpected error" } },
      });
    }
  });
});
