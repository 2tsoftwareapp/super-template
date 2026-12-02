"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { emailField, nameField, passwordField, TextField, Button } from "@lean/ui";

const schema = z.object({
  email: emailField,
  displayName: nameField,
  password: passwordField,
});

export type NewUser = z.infer<typeof schema>;

const EMPTY: NewUser = { email: "", displayName: "", password: "" };

export function UserCreateForm({ onCreate }: { onCreate: (user: NewUser) => Promise<boolean> }) {
  const form = useForm<NewUser>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    if (await onCreate(values)) {
      form.reset(EMPTY);
    }
  });

  return (
    <form onSubmit={onSubmit} className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
      <TextField
        id="new-email"
        label="Email"
        type="email"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <TextField
        id="new-name"
        label="Display name"
        error={form.formState.errors.displayName?.message}
        {...form.register("displayName")}
      />
      <TextField
        id="new-password"
        label="Password"
        type="password"
        placeholder="At least 8 characters"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Create user
      </Button>
    </form>
  );
}
