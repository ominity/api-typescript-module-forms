# `@ominity/api-module-forms`

TypeScript SDK module for the Ominity Forms API.

This package plugs into [`@ominity/api-typescript`](https://www.npmjs.com/package/@ominity/api-typescript) and adds typed access to:

- forms list
- form get
- form submissions list
- form submission get
- form submission create
- form submission update
- form submission delete

## Install

```bash
npm install @ominity/api-typescript @ominity/api-module-forms
```

## Usage

```ts
import { Ominity } from "@ominity/api-typescript";
import { formsModule } from "@ominity/api-module-forms";

const ominity = new Ominity({
  serverURL: "https://tenant-a.ominity.com/api",
  security: {
    apiKey: process.env.OMINITY_API_KEY ?? "",
  },
  modules: [formsModule()],
});
```

You can also register the module after construction:

```ts
import { Ominity } from "@ominity/api-typescript";
import { FormsModule } from "@ominity/api-module-forms";

const ominity = new Ominity({
  serverURL: "https://tenant-a.ominity.com/api",
  security: {
    apiKey: process.env.OMINITY_API_KEY ?? "",
  },
});

ominity.use(FormsModule);
```

## Forms

### List forms

```ts
const forms = await ominity.modules.forms.forms.list({
  page: 1,
  limit: 20,
  filter: {
    id: 2,
  },
});

console.log(forms.items);
console.log(forms.count);
```

### Get form

```ts
const form = await ominity.modules.forms.forms.get({
  id: 2,
});

console.log(form.id);
console.log(form.name);
```

Form resources can include embedded field definitions from the HAL payload:

```ts
const fields = form.embedded?.form_fields ?? [];

for (const field of fields) {
  console.log(field.name, field.type);
}
```

## Submissions

### List submissions

```ts
const submissions = await ominity.modules.forms.submissions.list({
  page: 1,
  limit: 20,
  filter: {
    formId: 2,
    // Every word must match the user, the form or an answer.
    search: "invoice",
    // Answers have no fixed names: filter on one with `data`.
    data: { email: "ann@northwind-supplies.example" },
    createdAt: { gte: "2026-11-01" },
  },
  sort: "-createdAt",
});

console.log(submissions.items);
```

### Get submission

```ts
const submission = await ominity.modules.forms.submissions.get({
  id: 15,
});

console.log(submission.formId);
console.log(submission.data);
```

### Create submission

```ts
const created = await ominity.modules.forms.submissions.create({
  formId: 2,
  userId: null,
  recaptchaToken: null,
  data: {
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1234567890",
    service: [],
    metadata: {
      locale: "en-US",
      page_url: "https://example.com/contact",
    },
  },
});

console.log(created.id);
```

### Update submission

```ts
const updated = await ominity.modules.forms.submissions.update({
  id: 15,
  body: {
    data: {
        name: "Jane Doe",
        email: "jane.doe@example.com"
    },
  },
});

console.log(updated.updatedAt);
```

### Delete submission

```ts
await ominity.modules.forms.submissions.delete({
  id: 15,
});
```

## Exported Types

This package exports the public models and operation types for forms and submissions, for example:

```ts
import type {
  Form,
  FormField,
  Submission,
  CreateSubmissionRequest,
  UpdateSubmissionRequest,
  ListSubmissionsResponse,
} from "@ominity/api-module-forms";
```

## Resource Shape Notes

- HAL `_links` are mapped to `links`
- HAL `_embedded.form_fields` is mapped to `embedded.form_fields`
- paginated collections are exposed as `{ items, count, links, ...pagination }`
- submission `data` is intentionally typed as `Record<string, unknown>` because form payloads are schema-driven
- submissions have `resource: "form_submission"` (API 2026-11; it was `submission`), forms `form`, fields `form_field`

## API changes (2026-11)

- Submission filters and sorts are camelCase: `formId`, `userId`, `createdAt`, `updatedAt` (the snake_case
  spellings `form_id`, `created_at` still work). New: `filter[search]` and explicit operators
  (`filter: { createdAt: { gte: "2026-11-01" } }`). Submissions are 25 per page by default, up to 250.
- Forms lists accept at most 250 per page.
- A refused list request (400) throws `ErrorResponse` with `queryErrors` (every problem, with `allowed` and
  `suggestion`) when used with `@ominity/api-typescript` 1.13 or later, which also reads the page size from the
  API's links.

## Current Scope

This package currently exposes:

- `ominity.modules.forms.forms`
- `ominity.modules.forms.submissions`

The backend Forms module also has standalone form-field endpoints, but this package does not expose a dedicated `fields` SDK resource yet.

## Development

```bash
npm run lint
npm run build
```
