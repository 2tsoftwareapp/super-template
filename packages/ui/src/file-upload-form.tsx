"use client";

import { useRef, useState } from "react";

import { errorMessage, sessionFetch } from "@lean/next-bff/client";

import { Button } from "./button";
import { Input } from "./input";

interface FileUploadFormProps {
  onUploaded: () => void;
  onError: (message: string | null) => void;
}

/** Multipart upload to the app's own BFF `/api/files`; the API enforces type and size limits. */
export function FileUploadForm({ onUploaded, onError }: FileUploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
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

    onUploaded();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input ref={inputRef} type="file" className="max-w-xs" aria-label="Choose a file" />
      <Button type="button" disabled={uploading} onClick={() => void upload()}>
        {uploading ? "Uploading…" : "Upload"}
      </Button>
    </div>
  );
}
