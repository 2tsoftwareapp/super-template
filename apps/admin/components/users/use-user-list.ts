"use client";

import { useCallback, useEffect, useState } from "react";
import { sessionFetch } from "@lean/next-bff/client";

import type { User } from "./users-table";

interface ListResponse {
  data: User[];
  meta: { total: number; page: number; totalPages: number };
}

const SEARCH_DELAY_MS = 250;
const PAGE_SIZE = 20;

/** Paged users matching `search`; reloads 250 ms after the last keystroke. */
export function useUserList(search: string, onError: (message: string) => void) {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (search.trim()) query.set("search", search.trim());
    const response = await sessionFetch(`/api/users?${query}`);

    if (!response.ok) {
      setLoading(false);
      onError(response.status === 403 ? "Your role cannot list users" : "Could not load users");
      return;
    }

    const body = (await response.json()) as ListResponse;
    setUsers(body.data);
    setMeta(body.meta);
    setLoading(false);
  }, [search, page, onError]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  function changePage(next: number): void {
    setPage(next);
  }

  return { users, meta, loading, load, changePage };
}
