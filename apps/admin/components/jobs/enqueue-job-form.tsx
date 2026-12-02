"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import { Button, Label } from "@lean/ui";

const schema = z.object({
  type: z.enum(["demo.echo", "demo.fail"]),
  payload: z
    .string()
    .refine((value) => value.trim() === "" || isJsonObject(value), "Must be a JSON object"),
});

function isJsonObject(value: string): boolean {
  try {
    const parsed: unknown = JSON.parse(value);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

type Values = z.infer<typeof schema>;

interface EnqueueJobFormProps {
  onEnqueued: () => void;
}

export function EnqueueJobForm({ onEnqueued }: EnqueueJobFormProps) {
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "demo.echo", payload: "" },
  });

  async function submit(values: Values): Promise<void> {
    setError(null);
    const payload = values.payload.trim() === "" ? {} : (JSON.parse(values.payload) as object);
    const response = await sendJson("/api/jobs", "POST", { type: values.type, payload });

    if (!response.ok) {
      setError(await errorMessage(response, "Could not enqueue the job"));
      return;
    }

    onEnqueued();
  }

  return (
    <form
      onSubmit={form.handleSubmit((v) => void submit(v))}
      className="flex flex-wrap items-end gap-3"
    >
      <div className="grid gap-2">
        <Label htmlFor="job-type">Type</Label>
        <select
          id="job-type"
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
          {...form.register("type")}
        >
          <option value="demo.echo">demo.echo</option>
          <option value="demo.fail">demo.fail</option>
        </select>
      </div>
      <div className="grid min-w-64 flex-1 gap-2">
        <Label htmlFor="job-payload">Payload (JSON object, optional)</Label>
        <input
          id="job-payload"
          className="h-9 rounded-md border bg-transparent px-3 font-mono text-sm"
          placeholder='{"message": "hello"}'
          aria-invalid={form.formState.errors.payload ? true : undefined}
          {...form.register("payload")}
        />
      </div>
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Enqueue
      </Button>
      {form.formState.errors.payload ? (
        <p role="alert" className="w-full text-sm text-destructive">
          {form.formState.errors.payload.message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="w-full text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
