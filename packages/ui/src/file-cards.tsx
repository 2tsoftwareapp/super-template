"use client";

import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { FileUploadForm } from "./file-upload-form";
import { FilesTable, type StoredFile } from "./files-table";
import { Pager } from "./pager";
import { SkeletonRows } from "./skeleton-rows";
import type { FileListMeta } from "./use-file-list";

export function FileUploadCard({
  onUploaded,
  onError,
}: {
  onUploaded: () => void;
  onError: (message: string | null) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload</CardTitle>
      </CardHeader>
      <CardContent>
        <FileUploadForm onUploaded={onUploaded} onError={onError} />
      </CardContent>
    </Card>
  );
}

export function FileListCard({
  files,
  meta,
  loading,
  onDelete,
  onPage,
  footer,
}: {
  files: StoredFile[];
  meta: FileListMeta;
  loading: boolean;
  onDelete: (file: StoredFile) => void;
  onPage: (page: number) => void;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="space-y-4">
        {loading && files.length === 0 ? (
          <SkeletonRows rows={4} columns={4} />
        ) : (
          <FilesTable files={files} onDelete={onDelete} />
        )}
        <Pager page={meta.page} totalPages={meta.totalPages} onChange={onPage} />
        {footer}
      </CardContent>
    </Card>
  );
}
