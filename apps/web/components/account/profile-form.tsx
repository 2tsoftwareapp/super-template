"use client";

import { useState } from "react";

import { useFormAction, FormError, TextField, Button } from "@lean/ui";
import { postJson } from "@lean/next-bff/client";

export function ProfileForm({ email, displayName }: { email: string; displayName: string }) {
  const [name, setName] = useState(displayName);
  const [saved, setSaved] = useState(false);
  const form = useFormAction(async () => {
    const failure = await postJson("/api/auth/me", { displayName: name }, "PATCH");
    setSaved(!failure);
    return failure;
  });

  return (
    <form onSubmit={form.submit} className="grid max-w-sm gap-4">
      <TextField id="email" label="Email" value={email} disabled readOnly />
      <TextField
        id="display-name"
        label="Name"
        required
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setSaved(false);
        }}
      />
      <FormError message={form.error} />
      {saved ? <p className="text-sm text-muted-foreground">Saved.</p> : null}
      <Button type="submit" className="w-fit" disabled={form.pending}>
        Save
      </Button>
    </form>
  );
}
