// Compile-time check of the module augmentation and the public types (run by `npm run test:types`).
import { ChannelClient } from "@ominity/api-typescript/channel";
import { formsModule, uploadedFile, type Form, type Submission, type Upload, type UploadedFile } from "@ominity/api-module-forms";

const client = new ChannelClient({ baseUrl: "https://shop.example.test", key: "pk_test", modules: [formsModule()] });

export async function check(): Promise<void> {
  const form: Form = await client.modules.forms.get(3, { include: "fields" });
  const fieldNames: string[] = (form._embedded?.form_fields ?? []).map((field) => field.name);
  const submission = await client.modules.forms.submit(form.id, { data: { [fieldNames[0] ?? "email"]: "ann@example.test" } });
  const executionId: string | undefined = submission.$meta.executionId;
  const saved: Submission = submission;
  void saved;
  void executionId;

  const upload: Upload = await client.modules.forms.createUpload(form.id, { field: "cv", filename: "cv.pdf", mimeType: "application/pdf", size: 1024 });
  const answer: UploadedFile = uploadedFile(upload);
  await client.modules.forms.submit(form.id, { data: { cv: answer } });
}
