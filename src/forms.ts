/**
 * The Forms module on the Channel API (`/api/channel/v1/forms/…`, `modules/core/Forms/routes/api/channel.php`).
 */

import { path } from "@ominity/api-typescript/module-kit";
import type { GetParams, Requester, RequestOptions, WithMeta } from "@ominity/api-typescript/module-kit";
import type { CreateUploadInput, Form, SubmitInput, Submission, Upload } from "./types.js";

export class Forms {
  constructor(private readonly http: Requester) {}

  /** `GET forms/{form}`: a published form (`include: "fields"` for its fields). */
  get(form: number | string, params?: GetParams, options?: RequestOptions): Promise<WithMeta<Form>> {
    return this.http.get(path`forms/${form}`, { include: params?.include, language: params?.language }, options);
  }

  /**
   * `POST forms/{form}/submissions`: the signed-in user's or nobody's. Limited per visitor (20 an hour per channel;
   * 429 beyond). The visitor's IP and browser come from the request (or `visitorIp` / `visitorAgent` with a secret
   * key), never from the body.
   */
  submit(form: number | string, input: SubmitInput, options?: RequestOptions): Promise<WithMeta<Submission>> {
    return this.http.post(path`forms/${form}/submissions`, input, options);
  }

  /** `POST forms/{form}/uploads`: a presigned upload for a file field. Source: route contract §10.5. */
  createUpload(form: number | string, input: CreateUploadInput, options?: RequestOptions): Promise<WithMeta<Upload>> {
    return this.http.post(path`forms/${form}/uploads`, input, options);
  }
}
