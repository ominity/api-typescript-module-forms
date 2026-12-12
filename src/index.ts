/**
 * `@ominity/api-module-forms`: forms on the Channel API, as a ChannelClient module.
 *
 * ```ts
 * const ominity = new ChannelClient({ baseUrl, key, modules: [formsModule()] });
 * await ominity.modules.forms.submit(3, { data: { email: "ann@example.test" } });
 * ```
 */

import type { ChannelModuleDefinition } from "@ominity/api-typescript/module-kit";
import { Forms } from "./forms.js";

export { Forms, uploadedFile } from "./forms.js";
export type * from "./types.js";

export function formsModule(): ChannelModuleDefinition<"forms", Forms> {
  return {
    name: "forms",
    init: (context) => new Forms(context.http),
  };
}

/** The module definition, for `client.use(FormsModule)`. */
export const FormsModule: ChannelModuleDefinition<"forms", Forms> = formsModule();

declare module "@ominity/api-typescript/module-kit" {
  interface ChannelModules {
    forms: Forms;
  }
}
