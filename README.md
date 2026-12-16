# `@ominity/api-module-forms`

Forms on the Ominity **Channel API**, as a module of
[`@ominity/api-typescript`](https://www.npmjs.com/package/@ominity/api-typescript) 2.0's `ChannelClient`:

- read a published form with its fields: `GET extensions/forms/{form}`
- submit it: `POST extensions/forms/{form}/submissions`
- upload a file for a file field: `POST extensions/forms/{form}/uploads` (a presigned `PUT`)

## Install

```bash
npm install @ominity/api-typescript@^2 @ominity/api-module-forms@^2
```

## Usage

```ts
import { ChannelClient } from "@ominity/api-typescript/channel";
import { formsModule } from "@ominity/api-module-forms";

const ominity = new ChannelClient({
  baseUrl: "https://shop.example.test",    // the installation
  key: "pk_live_…",                         // the channel's publishable key: fine in a browser
  language: "nl",
  modules: [formsModule()],
});
// or later: ominity.use(formsModule());
```

### Read a form

```ts
const form = await ominity.modules.forms.get(3, { include: "fields" });

for (const field of form._embedded?.formFields ?? []) {
  console.log(field.name, field.type, field.validation?.isRequired);
}
```

### Submit

```ts
const submission = await ominity.modules.forms.submit(3, {
  data: { email: "ann@example.test", message: "Hello" },
  recaptchaToken, // when the form has a captcha
});
submission.id;
submission.$meta.executionId;
```

Submissions are limited per visitor (20 an hour per channel; `429` beyond) and the captcha is checked against the
visitor's IP. From a server with the secret key, pass the visitor's IP and browser so the limits and the captcha
apply to the visitor and not your server:

```ts
await ominity.withContext({ visitorIp, visitorAgent }).modules.forms.submit(3, { data });
```

A signed-in user's submission is theirs (pass `accessToken` to the client); otherwise it is anonymous. The answers
are not returned.

### Upload a file

```ts
import { uploadedFile } from "@ominity/api-module-forms";

const upload = await ominity.modules.forms.createUpload(3, {
  field: "cv", filename: file.name, mimeType: file.type, size: file.size,
});
await fetch(upload.url, { method: upload.method, headers: upload.headers, body: file }); // before upload.expiresAt
await ominity.modules.forms.submit(3, { data: { cv: uploadedFile(upload) } });         // { key, filename, mimeType, size }
```

The field's rules limit the size and types (10 MB and common documents and images when it has none, never more than
25 MB, never HTML, SVG or scripts); 30 uploads per hour per visitor.

### Errors

Every failure is the SDK's `OminityApiError`:

```ts
import { OminityApiError } from "@ominity/api-typescript/channel";

try {
  await ominity.modules.forms.submit(3, { data });
} catch (error) {
  if (error instanceof OminityApiError && error.status === 422) {
    console.log(error.fields); // { "data.email": ["The email field is required."] }
  }
}
```

## Upgrading from 1.x

| 1.x (legacy API) | 2.0 (Channel API) |
| --- | --- |
| `new Ominity({ serverURL, security, modules: [formsModule()] })` | `new ChannelClient({ baseUrl, key, modules: [formsModule()] })` |
| `ominity.modules.forms.forms.get({ id: 3 })` | `ominity.modules.forms.get(3, { include: "fields" })` |
| `form.embedded.form_fields` | `form._embedded?.formFields` |
| `ominity.modules.forms.submissions.create({ formId, data })` | `ominity.modules.forms.submit(formId, { data })` |
| `forms.list`, `submissions.list/get/update/delete` | not on the Channel API (back-office): keep forms 1.x with `@ominity/api-typescript/legacy` on your server |

## Development

```bash
npm ci
npm run lint
npm run build
npm test
```

`npm version <x.y.z>` keeps `jsr.json` in step (`sync-version`).
