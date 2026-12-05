"use client";

import { useEffect, useState } from "react";
import { usersResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

const SEARCH_DELAY_MS = 250;
const PAGE_SIZE = 20;
const EMPTY_META = { total: 0, page: 1, totalPages: 1 };

function listPath(search: string, status: string, page: number): string {
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (search.trim()) query.set("search", search.trim());
  if (status) query.set("status", status);
  return `/api/users?${query}`;
}

function errorForStatus(status: number): string {
  return status === 403 ? "Your role cannot list users" : "Could not load users";
}

/** Paged users matching `search` + `status`; reloads 250 ms after the last change. */
export function useUserList(
  search: string,
  status: string,
  onError: (message: string | null) => void,
) {
  const [page, setPage] = useState(1);
  const [path, setPath] = useState(() => listPath(search, status, 1));
  const { data, error, loading, reload } = useApiResource(
    path,
    usersResponseSchema,
    errorForStatus,
  );

  useEffect(() => {
    const timer = setTimeout(() => setPath(listPath(search, status, page)), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, status, page]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  useEffect(() => {
    onError(error);
  }, [error, onError]);

  return {
    users: data?.data ?? [],
    meta: data?.meta ?? { ...EMPTY_META, page },
    loading,
    load: reload,
    changePage: setPage,
  };
}
