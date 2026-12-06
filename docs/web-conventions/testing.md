# Testing web behavior

## UAT layout

```text
tests/uat/
  env.ts
  helpers.ts
  admin.spec.ts
  web-auth.spec.ts
  theme.spec.ts
  files.spec.ts
  jobs.spec.ts
  notifications.spec.ts
  routing.spec.ts
  users.spec.ts
```

Organize specs by user-visible flow or resource, not by implementation file.

## What a web flow test must prove

A useful UAT proves a user can complete the flow, not merely that the page
renders:

- files: upload, download and delete;
- jobs: enqueue and inspect the result;
- notifications: compose, search recipient, receive and mark read;
- users: create, edit, block and delete;
- auth: validation, failed login, successful login and return-url redirect;
- theme: tokens, dark mode and persistence.

## Test data rules

- Create isolated users/files for destructive flows.
- Delete or mutate only data created by the test.
- Do not assume seeded rows appear on the first page when search or pagination
  exists.
- Use shared helpers for repeated login and registration setup.
- Keep environment URLs and seeded credentials in `env.ts`.

## Locator rules

Prefer user-visible locators:

```ts
page.getByRole("button", { name: "Upload", exact: true });
page.getByRole("row").filter({ hasText: email });
page.locator("#recipient-search");
```

Do not assert Tailwind class strings. Theme tests may inspect CSS custom
properties because that is their subject.

## Coverage expectations

When adding a frontend feature, add or update UAT for:

- the happy path;
- one validation or failure path;
- empty state if the feature has one;
- responsive behavior only when the layout has a special mobile contract.

A happy-path-only suite is a smoke test, not proof of the feature.
