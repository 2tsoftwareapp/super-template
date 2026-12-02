import type { ComponentProps } from "react";

import { Input } from "./input";
import { Label } from "./label";

type TextFieldProps = ComponentProps<typeof Input> & {
  id: string;
  label: string;
  /** Validation message shown inline under the input; marks the input aria-invalid. */
  error?: string;
};

export function TextField({ id, label, error, ...input }: TextFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={error ? true : undefined} {...input} />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
