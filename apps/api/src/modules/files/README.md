# Files feature

Upload metadata, object storage and download authorization.

## Owns / Does not own

- Owns upload/list/get/delete/download behavior for user files.
- Owns the metadata row and the local-disk object write/delete coordination.
- Does not own virus scanning, image processing or a second storage driver yet.

## Shape

- `files.service.ts` coordinates metadata and object bytes.
- `files.repository.ts` owns metadata queries.
- `files.controller.ts` handles multipart upload and binary download responses.

## Invariants and gotchas

- Upload size is enforced before buffering the file.
- Admins list every file; regular users only list their own uploads.
- Metadata is deleted before bytes so a failed unlink only leaks disk, never
  access.
- Missing and forbidden files both look like 404 to non-owners.

## Verification

`files.e2e.spec.ts` covers upload, listing, download, authorization and storage
failure paths.
