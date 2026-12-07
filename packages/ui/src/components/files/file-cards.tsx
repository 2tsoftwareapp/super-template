"use client";

import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { FileUploadForm } from "./file-upload-form";
import { FilesTable, type FileRow } from "./files-table";
import { Pager } from "../layout/pager";
import { SkeletonRows } from "../feedback/skeleton-rows";

interface FileListMeta {
  page: number;
  total: number;
  totalPages: number;
}

export function FileUploadCard({
  onUpload,
  onUploaded,
  onErrorChange,
}: {
  onUpload: (file: File) => Promise<boolean>;
  onUploaded: () => void;
  onErrorChange: (message: string | null) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload</CardTitle>
      </CardHeader>
      <CardContent>
        <FileUploadForm onUpload={onUpload} onUploaded={onUploaded} onErrorChange={onErrorChange} />
      </CardContent>
    </Card>
  );
}

export function FileListCard({
  files,
  meta,
  loading,
  downloadHref,
  onDelete,
  onPageChange,
  pagination,
  footer,
}: {
  files: FileRow[];
  meta: FileListMeta;
  loading: boolean;
  downloadHref: (file: FileRow) => string;
  onDelete: (file: FileRow) => void;
  onPageChange: (page: number) => void;
  pagination?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="space-y-4">
        {loading && files.length === 0 ? (
          <SkeletonRows rows={4} columns={4} />
        ) : (
          <FilesTable files={files} downloadHref={downloadHref} onDelete={onDelete} />
        )}
        {pagination ?? (
          <Pager page={meta.page} totalPages={meta.totalPages} onPageChange={onPageChange} />
        )}
        {footer}
      </CardContent>
    </Card>
  );
}
