"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import { Button } from "@lean/ui/primitives/button";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { Textarea } from "@lean/ui/primitives/textarea";
import { toast } from "@lean/ui/toast";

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

    toast.success(`Enqueued ${values.type}`);
    form.reset({ type: values.type, payload: "" });
    onEnqueued();
  }

  return (
    <form onSubmit={form.handleSubmit((v) => void submit(v))} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[200px_1fr_auto] sm:items-end">
        <div className="grid gap-2">
          <Label htmlFor="job-type">Type</Label>
          <NativeSelect id="job-type" {...form.register("type")}>
            <option value="demo.echo">demo.echo</option>
            <option value="demo.fail">demo.fail</option>
          </NativeSelect>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="job-payload">Payload (JSON object, optional)</Label>
          <Textarea
            id="job-payload"
            rows={2}
            className="font-mono text-xs"
            placeholder='{"message": "hello"}'
            aria-invalid={form.formState.errors.payload ? true : undefined}
            {...form.register("payload")}
          />
        </div>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Enqueue
        </Button>
      </div>
      {form.formState.errors.payload ? (
        <p role="alert" className="text-sm text-destructive">
          {form.formState.errors.payload.message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
