import type { ComponentProps } from "react";

import { Input } from "../../ui/input";
import { Label } from "../../ui/label";

type TextFieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  /** Validation message shown inline under the input; marks the input aria-invalid. */
  error?: string;
};

export function TextField({ id, label, error, ...input }: TextFieldProps) {
  const errorId = `${id}-error`;
  const describedBy = [input["aria-describedby"], error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        {...input}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
