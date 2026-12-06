# Admin files feature

Admin view of every uploaded file.

## Owns / Does not own

- Owns admin files screen orchestration and success/error placement.
- Does not own endpoint construction or file mutations; `useFileList` in
  `@lean/next-bff` owns them.
- Does not own upload/download authorization; the API does.

## Shape

`files-screen.tsx` wires the shared file resource hook to shared upload/card UI.

## Invariants and gotchas

- Admins see uploads from all users; web users see only their own files.
- Mutation success uses toast because there is no form-level error surface.
- Download remains a same-app `/api/files/:id/download` link.

## Verification

`tests/uat/files.spec.ts` covers the shared resource through the web surface.
Add admin-specific UAT when admin file behavior diverges.
