"use client";

import { useEffect, useState } from "react";
import { usersResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

const RECIPIENT_LIMIT = 20;
const SEARCH_DELAY_MS = 250;

function buildRecipientPath(search: string): string {
  const query = new URLSearchParams({ page: "1", limit: String(RECIPIENT_LIMIT) });
  if (search.trim()) query.set("search", search.trim());
  return `/api/users?${query}`;
}

/** Recipient candidates for the compose form, reloaded after a short search debounce. */
export function useRecipientUsers() {
  const [search, setSearch] = useState("");
  const [path, setPath] = useState(() => buildRecipientPath(""));
  const { data, error, loading } = useApiResource(
    path,
    usersResponseSchema,
    "Could not load users",
  );

  useEffect(() => {
    const timer = setTimeout(() => setPath(buildRecipientPath(search)), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  return {
    users: data?.data ?? [],
    search,
    setSearch,
    resetSearch: () => setSearch(""),
    error,
    loading,
  };
}
