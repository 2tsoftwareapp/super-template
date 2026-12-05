"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ZodError, type ZodType } from "zod";

import { sessionFetch } from "./client";

type ErrorMessage = string | ((status: number) => string);

class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function statusMessage(message: ErrorMessage, status: number): string {
  return typeof message === "function" ? message(status) : message;
}

function resolveError(cause: unknown, message: ErrorMessage): string {
  if (cause instanceof ZodError) return "The server returned an unexpected response";
  return cause instanceof HttpError
    ? statusMessage(message, cause.status)
    : "Could not reach the server";
}

function isStale(requestSeq: { current: number }, requestId: number): boolean {
  return requestSeq.current !== requestId;
}

interface RequestControl {
  requestSeq: { current: number };
  controllerRef: { current: AbortController | null };
  controller: AbortController;
  setLoading: (loading: boolean) => void;
}

function finishRequest(control: RequestControl, requestId: number): void {
  if (isStale(control.requestSeq, requestId)) return;
  control.setLoading(false);
  if (control.controllerRef.current === control.controller) control.controllerRef.current = null;
}

/**
 * Browser resource loader with validation, cancellation and stale-response protection.
 * `reload(true)` refreshes without flipping the loading state (used by polling).
 */
export function useApiResource<T>(path: string, schema: ZodType<T>, errorMessage: ErrorMessage) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestSeq = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(
    async (silent = false) => {
      const requestId = ++requestSeq.current;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      if (!silent) setLoading(true);

      try {
        const response = await sessionFetch(path, { signal: controller.signal });
        if (!response.ok) throw new HttpError(response.status);
        const parsed = schema.parse(await response.json());
        if (isStale(requestSeq, requestId)) return;
        setData(parsed);
        setError(null);
      } catch (cause) {
        if (isAbort(cause) || isStale(requestSeq, requestId)) return;
        setError(resolveError(cause, errorMessage));
      } finally {
        finishRequest({ requestSeq, controllerRef, controller, setLoading }, requestId);
      }
    },
    [path, schema, errorMessage],
  );

  useEffect(() => {
    void load();
    return () => controllerRef.current?.abort();
  }, [load]);

  return { data, error, loading, reload: load, setError };
}
