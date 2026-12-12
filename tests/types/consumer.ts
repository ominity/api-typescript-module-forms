// Compile-time check of the module augmentation and the public types (run by `npm run test:types`).
import { ChannelClient } from "@ominity/api-typescript/channel";
import { formsModule, type Form, type Submission } from "@ominity/api-module-forms";

const client = new ChannelClient({ baseUrl: "https://shop.example.test", key: "pk_test", modules: [formsModule()] });

export async function check(): Promise<void> {
  const form: Form = await client.modules.forms.get(3, { include: "fields" });
  const fieldNames: string[] = (form._embedded?.form_fields ?? []).map((field) => field.name);
  const submission = await client.modules.forms.submit(form.id, { data: { [fieldNames[0] ?? "email"]: "ann@example.test" } });
  const executionId: string | undefined = submission.$meta.executionId;
  const saved: Submission = submission;
  void saved;
  void executionId;
}
