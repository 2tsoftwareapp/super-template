"use client";

import { errorMessage, sendJson } from "@lean/next-bff/client";

import { ErrorRetry } from "@lean/ui/error-retry";
import { FileListCard, FileUploadCard } from "@lean/ui/file-cards";
import type { StoredFile } from "@lean/ui/files-table";
import { toast } from "@lean/ui/toast";
import { useFileList } from "@lean/ui/use-file-list";
import { PageHeader } from "@lean/ui/page-header";

export default function FilesPage() {
  const { files, meta, error, loading, load, setPage, setError } = useFileList();

  async function remove(file: StoredFile): Promise<void> {
    setError(null);
    const response = await sendJson(`/api/files/${file.id}`, "DELETE");

    if (!response.ok) {
      setError(await errorMessage(response, "Could not delete the file"));
      return;
    }

    toast.success(`Deleted ${file.originalName}`);
    await load();
  }

  return (
    <main className="space-y-4">
      <PageHeader
        title={`Files (${meta.total})`}
        description="Every upload stored by the API; admins see uploads from all users."
      />
      <FileUploadCard
        onUploaded={() => {
          toast.success("File uploaded");
          void load();
        }}
        onError={setError}
      />
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <FileListCard
        files={files}
        meta={meta}
        loading={loading}
        onDelete={(file) => void remove(file)}
        onPage={setPage}
      />
    </main>
  );
}
