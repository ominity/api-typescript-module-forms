# Changelog

## 2.0.0 (unreleased)

Built on `@ominity/api-typescript` 2.0 and the Channel API. Upgrading: see "Upgrading from 1.x" in the README.

### Added

- A `ChannelClient` module: `formsModule()` / `FormsModule`, available as `client.modules.forms`.
- `get(form)`: a published form with its fields.
- `submit(form, { data, recaptchaToken })`: a submission, with an idempotency key, from a browser with the
  publishable key or from a server.
- `createUpload(form, { field, filename, mimeType, size })`: a presigned `PUT` for a file field, and
  `uploadedFile(upload)`: the field's answer (`{ key, filename, mimeType, size }`) for `submit`.
- Tests, run in CI.

### Changed

- Requires `@ominity/api-typescript` 2.0 (peer `^2.0.0`) and Node 20 or newer.
- Extension endpoints are called under `/extensions/` (for example `/api/channel/v1/extensions/bookings/...`).
- Uses the SDK's module kit instead of deep imports of SDK internals.
- Answers are the API's JSON with `_links` / `_embedded` kept and metadata on `$meta`; errors are the SDK's
  `OminityApiError`.

### Removed

- Listing forms and listing, reading, updating and deleting submissions: these are back-office tasks, not on the
  Channel API. Use the legacy client (`@ominity/api-typescript/legacy`) with forms module 1.x on your server until the
  Admin API has them.

### Fixed

- The package's source dialect was still the template's (`@ominity/api-modules-template/source`).
- The SDK development dependency pointed at 0.0.3.
- The npm package left out the built files (`dist` was in `.npmignore`).
