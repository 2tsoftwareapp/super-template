"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { USER_ROLES } from "@lean/next-bff/contracts";

import { FormError } from "@lean/ui/components/feedback/form-error";
import { Button } from "@lean/ui/primitives/button";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { emailField, nameField, passwordField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({
  email: emailField,
  displayName: nameField,
  password: passwordField,
  role: z.enum(USER_ROLES),
});

export type NewUser = z.infer<typeof schema>;

const DEFAULT_VALUES: NewUser = { email: "", displayName: "", password: "", role: "USER" };

interface UserCreateFormProps {
  onSubmit: (values: NewUser) => Promise<string | null>;
}

export function UserCreateForm({ onSubmit }: UserCreateFormProps) {
  const form = useForm<NewUser>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit(values);
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    form.reset(DEFAULT_VALUES);
  });

  return (
    <form onSubmit={submit} className="grid gap-4">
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
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </NativeSelect>
      </div>
      <FormError message={form.formState.errors.root?.message ?? null} />
      <Button type="submit" disabled={form.formState.isSubmitting}>
        Create user
      </Button>
    </form>
  );
}
