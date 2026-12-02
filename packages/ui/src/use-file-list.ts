"use client";

import { useCallback, useEffect, useState } from "react";
import { sessionFetch } from "@lean/next-bff/client";

import type { StoredFile } from "./files-table";

export interface FileListMeta {
  page: number;
  total: number;
  totalPages: number;
}

interface ListResponse {
  data: StoredFile[];
  meta: FileListMeta;
}

const PAGE_SIZE = 20;

/** Paged file listing shared by the web and admin files pages. */
export function useFileList() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [meta, setMeta] = useState<FileListMeta>({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const response = await sessionFetch(`/api/files?page=${page}&limit=${PAGE_SIZE}`);

    if (!response.ok) {
      setLoading(false);
      setError(response.status === 403 ? "Your role cannot list files" : "Could not load files");
      return;
    }

    const body = (await response.json()) as ListResponse;
    setFiles(body.data);
    setMeta(body.meta);
    setError(null);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  return { files, meta, error, loading, load, setPage, setError };
}
