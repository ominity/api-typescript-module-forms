# Usage

```ts
import { ChannelClient } from "@ominity/api-typescript/channel";
import { formsModule } from "@ominity/api-module-forms";

const ominity = new ChannelClient({
  baseUrl: "https://shop.example.test",
  key: process.env["OMINITY_PUBLISHABLE_KEY"] ?? "",
  modules: [formsModule()],
});

const form = await ominity.modules.forms.get(3, { include: "fields" });
console.log(form._embedded?.form_fields?.map((field) => field.name));

await ominity.modules.forms.submit(3, { data: { email: "ann@example.test" } });
```
