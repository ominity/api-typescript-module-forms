# `@ominity/api-module-forms`

Forms on the Ominity **Channel API**, as a module of
[`@ominity/api-typescript`](https://www.npmjs.com/package/@ominity/api-typescript) 2.0's `ChannelClient`:

- read a published form with its fields: `GET forms/{form}`
- submit it: `POST forms/{form}/submissions`
- upload a file for a file field: `POST forms/{form}/uploads` (route contract §10.5 of the platform's client plan;
  answers 404 on an installation that does not have it yet)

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

for (const field of form._embedded?.form_fields ?? []) {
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
const upload = await ominity.modules.forms.createUpload(3, {
  field: "cv", filename: file.name, contentType: file.type, size: file.size,
});
await fetch(upload.url, { method: upload.method ?? "PUT", headers: upload.headers, body: file });
await ominity.modules.forms.submit(3, { data: { cv: upload.token } });
```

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
| `form.embedded.form_fields` | `form._embedded?.form_fields` |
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
