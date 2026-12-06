"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { jsonValueSchema, type JsonValue } from "@lean/next-bff/contracts";

import { FormError } from "@lean/ui/components/feedback/form-error";
import { Button } from "@lean/ui/primitives/button";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { Textarea } from "@lean/ui/primitives/textarea";

const ENQUEUEABLE_JOB_TYPES = ["demo.echo", "demo.fail"] as const;

const schema = z.object({
  type: z.enum(ENQUEUEABLE_JOB_TYPES),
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

function parsePayload(value: string): JsonValue {
  if (value.trim() === "") return {};
  return jsonValueSchema.parse(JSON.parse(value));
}

type Values = z.infer<typeof schema>;

interface EnqueueJobFormProps {
  onSubmit: (values: { type: Values["type"]; payload: JsonValue }) => Promise<string | null>;
}

export function EnqueueJobForm({ onSubmit }: EnqueueJobFormProps) {
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "demo.echo", payload: "" },
  });

  async function submit(values: Values): Promise<void> {
    setError(null);
    const failure = await onSubmit({ type: values.type, payload: parsePayload(values.payload) });
    if (failure) {
      setError(failure);
      return;
    }
    form.reset({ type: values.type, payload: "" });
  }

  return (
    <form onSubmit={form.handleSubmit((v) => void submit(v))} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[200px_1fr_auto] sm:items-end">
        <div className="grid gap-2">
          <Label htmlFor="job-type">Type</Label>
          <NativeSelect id="job-type" {...form.register("type")}>
            {ENQUEUEABLE_JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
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
      <FormError message={error} />
    </form>
  );
}
