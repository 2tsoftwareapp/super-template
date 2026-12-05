"use client";

import { useState } from "react";
import { filesResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

export interface FileListMeta {
  page: number;
  total: number;
  totalPages: number;
}

const PAGE_SIZE = 20;
const EMPTY_META: FileListMeta = { page: 1, total: 0, totalPages: 1 };

function errorForStatus(status: number): string {
  return status === 403 ? "Your role cannot list files" : "Could not load files";
}

/** Paged file listing shared by the web and admin files pages. */
export function useFileList() {
  const [page, setPage] = useState(1);
  const path = `/api/files?page=${page}&limit=${PAGE_SIZE}`;
  const { data, error, loading, reload, setError } = useApiResource(
    path,
    filesResponseSchema,
    errorForStatus,
  );

  return {
    files: data?.data ?? [],
    meta: data?.meta ?? { ...EMPTY_META, page },
    error,
    loading,
    load: reload,
    setPage,
    setError,
  };
}
