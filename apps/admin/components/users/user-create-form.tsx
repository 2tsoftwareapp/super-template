"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@lean/ui/primitives/button";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { emailField, nameField, passwordField } from "@lean/ui/schemas";
import { TextField } from "@lean/ui/text-field";

const schema = z.object({
  email: emailField,
  displayName: nameField,
  password: passwordField,
  role: z.enum(["USER", "ADMIN"]),
});

export type NewUser = z.infer<typeof schema>;

const EMPTY: NewUser = { email: "", displayName: "", password: "", role: "USER" };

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
    <form onSubmit={onSubmit} className="grid gap-4">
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
      <div className="grid gap-2">
        <Label htmlFor="new-role">Role</Label>
        <NativeSelect id="new-role" {...form.register("role")}>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </NativeSelect>
      </div>
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Create user
      </Button>
    </form>
  );
}
