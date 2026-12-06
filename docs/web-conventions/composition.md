# Component composition

## Page files are route entries, not god files

`app/(<surface-type>)/<feature>/page.tsx` is the framework entry point. It wires the route to a
screen. It is not the place for tables, forms, mutations or repeated conditional
rendering.

A simple page can compose static content directly. An interactive feature page
should be thin:

```tsx
import { UsersScreen } from "@/components/users/users-screen";

export default function UsersPage() {
  return <UsersScreen />;
}
```

A page file becomes a god file when it starts doing several of these at once:
owning filter state, calling mutations, rendering a table, rendering dialogs,
formatting rows and deciding error policy. Split before that happens. As a
review signal, an interactive `page.tsx` over roughly 80 lines almost always
needs a screen or view extraction.

## The three frontend component layers

```text
page.tsx                  route entry
  └─ <feature>-screen.tsx orchestration/container
       ├─ data hooks      server state and endpoint behavior
       └─ view components rendering and local interaction state
            └─ @lean/ui   shared presentational primitives/composites
```

### 1. Route entry

Owns only:

- metadata, route params and normalized route query values when it is a server
  component;
- choosing the screen for the route;
- static composition for truly static pages.

Must not own:

- endpoint paths;
- mutation implementations;
- table columns;
- form validation schemas;
- large conditional rendering trees.

### 2. Screen/container

`<feature>-screen.tsx` is the client-side orchestrator. It owns:

- search/filter/pagination UI state;
- wiring interactive filter/pagination state into a data hook;
- invoking mutations;
- deciding success toast, navigation and retry behavior;
- composing toolbar, content, dialog and error states.

It does not implement row rendering, field rendering or primitive layout details.
Those belong in view components.

### 3. View components

`users-table.tsx`, `user-create-form.tsx` and similar components are controlled
views. They receive data and callbacks:

```tsx
<UsersTable users={users} onDelete={deleteUser} onToggleStatus={toggleStatus} />
```

They may own local interaction state that does not escape the component, such as
whether a confirmation dialog is open. They must not fetch server data or know
endpoint paths.

## Forms

A form owns input control, client-side validation and submit serialization. The
screen owns what happens after submit: calling the mutation, closing the dialog,
reloading and showing a toast.

A submit callback should resolve to the error message to display, or `null` on
success. The parent uses `null` to close a dialog or navigate; the form uses an
error string as field/root form error. Do not let the form call the endpoint
directly.

## Extraction rule

Extract when one of these is true:

- the same JSX block is rendered more than once;
- a component has two distinct responsibilities, such as toolbar plus table plus
  dialog orchestration;
- a nested function is needed only to keep the parent under the size limit;
- a view can be tested or reasoned about independently.

Do not extract one-line wrappers or create a file per JSX element. The goal is a
deep screen with meaningful view units, not maximum file count.
