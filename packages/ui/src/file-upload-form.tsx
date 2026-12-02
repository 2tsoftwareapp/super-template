"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";

import { errorMessage, sessionFetch } from "@lean/next-bff/client";

import { Button } from "./button";

const ACCEPTED = "image/png,image/jpeg,image/webp,application/pdf,text/plain,text/csv";

interface FileUploadFormProps {
  maxBytes?: number;
  onUploaded: () => void;
  onError: (message: string | null) => void;
}

function formatLimit(bytes: number): string {
  return `${Math.round(bytes / 1024 / 1024)} MB`;
}

/** Multipart upload to the app's own BFF `/api/files`; the API enforces type and size limits. */
export function FileUploadForm({
  maxBytes = 5 * 1024 * 1024,
  onUploaded,
  onError,
}: FileUploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(): Promise<void> {
    const file = inputRef.current?.files?.[0];

    if (!file || uploading) {
      return;
    }

    setUploading(true);
    onError(null);

    const form = new FormData();
    form.append("file", file);

    const response = await sessionFetch("/api/files", { method: "POST", body: form });
    setUploading(false);

    if (!response.ok) {
      onError(await errorMessage(response, "Could not upload the file"));
      return;
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    setFileName(null);
    onUploaded();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border bg-background px-3 text-sm shadow-xs transition-colors hover:bg-accent">
          <Upload className="size-4" aria-hidden />
          <span>{fileName ?? "Choose a file"}</span>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED}
            className="sr-only"
            aria-label="Choose a file"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          />
        </label>
        <Button type="button" disabled={uploading || !fileName} onClick={() => void upload()}>
          {uploading ? "Uploading…" : "Upload"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        PNG, JPEG, WebP, PDF, plain text or CSV — up to {formatLimit(maxBytes)}.
      </p>
    </div>
  );
}
