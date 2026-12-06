# Web files feature

Personal file upload, list, download and delete surface.

## Owns / Does not own

- Owns web files screen orchestration and mutation feedback placement.
- Does not own endpoint construction or file mutations; `useFileList` does.
- Does not enforce ownership; the API does.

## Shape

`files-screen.tsx` wires the shared file resource hook to shared upload/table
UI.

## Invariants and gotchas

- Web users see only their own uploads even though the screen code is similar
  to admin files.
- Upload/delete success uses toast when there is no form error surface.
- Download links stay on the same app's BFF route so cookies are same-origin.

## Verification

`tests/uat/files.spec.ts` covers upload, download and delete end to end.
