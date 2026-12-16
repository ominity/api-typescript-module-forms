import assert from "node:assert/strict";
import test from "node:test";
import { ChannelClient, OminityApiError } from "@ominity/api-typescript/channel";
import { FormsModule, formsModule, uploadedFile } from "../dist/esm/index.js";

const HAL = { "content-type": "application/hal+json" };

function recording(options = {}, ...responses) {
  const seen = [];
  const client = new ChannelClient({
    baseUrl: "https://shop.example.test",
    key: "pk_test",
    retries: false,
    modules: [formsModule()],
    fetcher: async (request) => {
      seen.push({ method: request.method, url: new URL(request.url), headers: request.headers, body: await request.clone().text() });
      return responses.shift() ?? new Response(JSON.stringify({ resource: "form" }), { status: 200, headers: HAL });
    },
    ...options,
  });
  return { client, seen };
}

test("GET extensions/forms/{form} with its fields", async () => {
  const form = {
    resource: "form", id: 3, name: "contact", title: "Contact us", description: null, publishedAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-01T00:00:00Z",
    _embedded: { formFields: [{ resource: "form_field", id: 1, formId: 3, type: "email", name: "email", label: "Email", order: 1 }] },
  };
  const { client, seen } = recording({ language: "nl" }, new Response(JSON.stringify(form), { status: 200, headers: HAL }));

  const result = await client.modules.forms.get(3, { include: "fields" });
  assert.equal(seen[0].method, "GET");
  assert.equal(seen[0].url.pathname, "/api/channel/v1/extensions/forms/3");
  assert.equal(seen[0].url.searchParams.get("include"), "fields");
  assert.equal(seen[0].headers.get("ominity-key"), "pk_test");
  assert.equal(seen[0].headers.get("accept-language"), "nl");
  assert.equal(seen[0].headers.get("idempotency-key"), null);
  assert.equal(result._embedded.formFields[0].name, "email");
});

test("POST extensions/forms/{form}/submissions sends the answers and the captcha token with an idempotency key", async () => {
  const { client, seen } = recording({}, new Response(JSON.stringify({ resource: "submission", id: 9, formId: 3, createdAt: "2026-12-12T10:00:00Z" }), { status: 201, headers: { ...HAL, "x-execution-id": "exec-1" } }));

  const submission = await client.modules.forms.submit(3, { data: { email: "ann@example.test", message: "Hello" }, recaptchaToken: "rc" });
  assert.equal(seen[0].method, "POST");
  assert.equal(seen[0].url.pathname, "/api/channel/v1/extensions/forms/3/submissions");
  assert.deepEqual(JSON.parse(seen[0].body), { data: { email: "ann@example.test", message: "Hello" }, recaptchaToken: "rc" });
  assert.match(seen[0].headers.get("idempotency-key"), /^[0-9a-f-]{36}$/);
  assert.equal(submission.id, 9);
  assert.equal(submission.$meta.executionId, "exec-1");
});

test("POST extensions/forms/{form}/uploads asks for a presigned upload; uploadedFile() is the field's answer", async () => {
  const answer = {
    key: "forms/tmp/3/01jf3q7r8m2x5v9c6b1n0k4t2y.pdf",
    url: "https://files.example.test/forms/tmp/3/01jf3q7r8m2x5v9c6b1n0k4t2y.pdf?X-Amz-Signature=x",
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    expiresAt: "2026-12-12T10:35:00+00:00",
    field: "cv",
    filename: "cv.pdf",
    mimeType: "application/pdf",
    size: 120000,
  };
  const { client, seen } = recording({}, new Response(JSON.stringify(answer), { status: 201, headers: { "content-type": "application/json" } }));

  const upload = await client.modules.forms.createUpload(3, { field: "cv", filename: "cv.pdf", mimeType: "application/pdf", size: 120000 });
  assert.equal(seen[0].method, "POST");
  assert.equal(seen[0].url.pathname, "/api/channel/v1/extensions/forms/3/uploads");
  assert.deepEqual(JSON.parse(seen[0].body), { field: "cv", filename: "cv.pdf", mimeType: "application/pdf", size: 120000 });
  assert.equal(upload.method, "PUT");
  assert.deepEqual(uploadedFile(upload), { key: answer.key, filename: "cv.pdf", mimeType: "application/pdf", size: 120000 });
});

test("a refused submission is an OminityApiError with its field messages", async () => {
  const { client } = recording({}, new Response(JSON.stringify({
    status: 422, code: "validation_failed", title: "Unprocessable Entity", detail: "Validation failed for the request",
    errors: { "data.email": ["The email field is required."] },
  }), { status: 422, headers: HAL }));

  await assert.rejects(client.modules.forms.submit(3, { data: {} }), (error) =>
    error instanceof OminityApiError && error.status === 422 && error.fields["data.email"][0] === "The email field is required.");
});

test("the module definition can be registered with use(), and follows withContext()", async () => {
  const { client, seen } = recording({ modules: [], accessToken: "a" });
  client.use(FormsModule);
  await client.modules.forms.get(3);
  await client.withContext({ accessToken: "b" }).modules.forms.get(3);
  assert.equal(seen[0].headers.get("authorization"), "Bearer a");
  assert.equal(seen[1].headers.get("authorization"), "Bearer b");
});
