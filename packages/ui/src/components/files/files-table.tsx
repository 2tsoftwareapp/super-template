"use client";

import { FolderOpen } from "lucide-react";

import { Button } from "../../ui/button";
import { EmptyState } from "../feedback/empty-state";
import { Time } from "../layout/relative-time";
import { ConfirmButton } from "../feedback/confirm-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../ui/table";
import { formatFileSize } from "../../lib/format-file-size";

export interface FileRow {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

interface FilesTableProps {
  files: FileRow[];
  downloadHref: (file: FileRow) => string;
  onDelete: (file: FileRow) => void;
}

export function FilesTable({ files, downloadHref, onDelete }: FilesTableProps) {
  if (files.length === 0) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="No files yet"
        description="Upload your first file with the form above — it shows up here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Type</TableHead>
          <TableHead>Size</TableHead>
          <TableHead className="hidden lg:table-cell">Uploaded</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => (
          <TableRow key={file.id}>
            <TableCell
              className="max-w-36 truncate font-medium sm:max-w-60 md:max-w-80"
              title={file.originalName}
            >
              {file.originalName}
            </TableCell>
            <TableCell className="hidden text-muted-foreground md:table-cell">
              {file.mimeType}
            </TableCell>
            <TableCell>{formatFileSize(file.sizeBytes)}</TableCell>
            <TableCell className="hidden lg:table-cell">
              <Time iso={file.createdAt} />
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-2">
                <Button asChild variant="outline" size="sm">
                  <a href={downloadHref(file)}>Download</a>
                </Button>
                <ConfirmButton
                  label="Delete"
                  title={`Delete ${file.originalName}?`}
                  description="The file and its stored bytes are removed. This cannot be undone."
                  onConfirm={() => onDelete(file)}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
