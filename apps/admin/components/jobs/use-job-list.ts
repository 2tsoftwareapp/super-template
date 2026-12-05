"use client";

import { useEffect, useState } from "react";
import { jobsResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

const PAGE_SIZE = 20;
const POLL_MS = 5000;
const EMPTY_META = { page: 1, total: 0, totalPages: 1 };

function errorForStatus(status: number): string {
  return status === 403 ? "Your role cannot inspect the queue" : "Could not load jobs";
}

/** Paged jobs filtered by status; polls every 5s so the queue looks live. */
export function useJobList(status: string) {
  const [page, setPage] = useState(1);
  const filter = status ? `&status=${status}` : "";
  const path = `/api/jobs?page=${page}&limit=${PAGE_SIZE}${filter}`;
  const { data, error, loading, reload } = useApiResource(path, jobsResponseSchema, errorForStatus);

  useEffect(() => {
    const timer = setInterval(() => void reload(true), POLL_MS);
    return () => clearInterval(timer);
  }, [reload]);

  return {
    jobs: data?.data ?? [],
    meta: data?.meta ?? { ...EMPTY_META, page },
    loading,
    error,
    load: reload,
    page,
    setPage,
  };
}
