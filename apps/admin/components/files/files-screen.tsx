"use client";

import { useFileList } from "@lean/next-bff/use-file-list";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { FileListCard, FileUploadCard } from "@lean/ui/components/files/file-cards";
import type { FileRow } from "@lean/ui/components/files/files-table";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { toast } from "@lean/ui/lib/toast";
import { WorkspacePageHeader, WorkspacePagination } from "@/components/workspace-layout";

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
    <div className="space-y-4">
      <WorkspacePageHeader>
        <PageHeader
          title={`Files (${meta.total})`}
          description="A shared view of uploaded documents and images. Manage files across all accounts."
        />
      </WorkspacePageHeader>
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
        pagination={<WorkspacePagination meta={meta} loading={loading} onPageChange={setPage} />}
      />
    </div>
  );
}
