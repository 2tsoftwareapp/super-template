"use client";

import { useState } from "react";

import { resolveMutationError, sessionFetch } from "./client";
import { filesResponseSchema } from "./contracts";
import { createEmptyPageMeta, type PageMeta } from "./page-meta";
import { useApiResource } from "./use-api-resource";

export type FileListMeta = PageMeta;

const PAGE_SIZE = 20;

function errorForStatus(status: number): string {
  return status === 403 ? "Your role cannot list files" : "Could not load files";
}

/** Paged file listing plus file mutations shared by the web and admin files screens. */
export function useFileList() {
  const [page, setPage] = useState(1);
  const path = `/api/files?page=${page}&limit=${PAGE_SIZE}`;
  const { data, error, loading, reload, setError } = useApiResource(
    path,
    filesResponseSchema,
    errorForStatus,
  );

  async function uploadFile(file: File): Promise<boolean> {
    setError(null);
    const form = new FormData();
    form.append("file", file);

    const failure = await resolveMutationError(
      sessionFetch("/api/files", { method: "POST", body: form }),
      "Could not upload the file",
    );
    if (failure) {
      setError(failure);
      return false;
    }
    await reload(true);
    return true;
  }

  async function deleteFile(id: string): Promise<boolean> {
    setError(null);
    const failure = await resolveMutationError(
      sessionFetch(`/api/files/${id}`, { method: "DELETE" }),
      "Could not delete the file",
    );
    if (failure) {
      setError(failure);
      return false;
    }
    await reload(true);
    return true;
  }

  return {
    files: data?.data ?? [],
    meta: data?.meta ?? createEmptyPageMeta(page),
    error,
    loading,
    reload,
    uploadFile,
    deleteFile,
    downloadHref: (id: string) => `/api/files/${id}/download`,
    setPage,
    setError,
  };
}
