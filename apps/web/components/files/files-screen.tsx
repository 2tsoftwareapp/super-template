"use client";

import { useFileList } from "@lean/next-bff/use-file-list";

import { ErrorRetry } from "@lean/ui/error-retry";
import { FileListCard, FileUploadCard } from "@lean/ui/file-cards";
import type { FileRow } from "@lean/ui/files-table";
import { toast } from "@lean/ui/toast";

export function FilesScreen() {
  const {
    files,
    meta,
    error,
    loading,
    reload,
    uploadFile,
    deleteFile,
    downloadHref,
    setPage,
    setError,
  } = useFileList();

  async function remove(file: FileRow): Promise<void> {
    if (await deleteFile(file.id)) {
      toast.success(`Deleted ${file.originalName}`);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Files</h1>
        <p className="text-sm text-muted-foreground">{meta.total} uploaded.</p>
      </div>
      <FileUploadCard
        onUpload={uploadFile}
        onUploaded={() => toast.success("File uploaded")}
        onErrorChange={setError}
      />
      {error ? <ErrorRetry message={error} onRetry={() => void reload()} /> : null}
      <FileListCard
        files={files}
        meta={meta}
        loading={loading}
        downloadHref={(file) => downloadHref(file.id)}
        onDelete={(file) => void remove(file)}
        onPageChange={setPage}
      />
    </main>
  );
}
