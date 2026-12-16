/**
 * The Forms module on the Channel API (`/api/channel/v1/extensions/forms/…`, `modules/core/Forms/routes/api/channel.php`).
 */

import { path } from "@ominity/api-typescript/module-kit";
import type { GetParams, Requester, RequestOptions, WithMeta } from "@ominity/api-typescript/module-kit";
import type { CreateUploadInput, Form, SubmitInput, Submission, Upload, UploadedFile } from "./types.js";

export class Forms {
  constructor(private readonly http: Requester) {}

  /** `GET extensions/forms/{form}`: a published form (`include: "fields"` for its fields). */
  get(form: number | string, params?: GetParams, options?: RequestOptions): Promise<WithMeta<Form>> {
    return this.http.get(path`extensions/forms/${form}`, { include: params?.include, language: params?.language }, options);
  }

  /**
   * `POST extensions/forms/{form}/submissions`: the signed-in user's or nobody's. Limited per visitor (20 an hour per channel;
   * 429 beyond). The visitor's IP and browser come from the request (or `visitorIp` / `visitorAgent` with a secret
   * key), never from the body.
   */
  submit(form: number | string, input: SubmitInput, options?: RequestOptions): Promise<WithMeta<Submission>> {
    return this.http.post(path`extensions/forms/${form}/submissions`, input, options);
  }

  /**
   * `POST extensions/forms/{form}/uploads` (201): a presigned upload for a file field of a published form. `PUT` the file to
   * `url` with `headers`, then submit `uploadedFile(upload)` as the field's answer. 30 per hour per visitor.
   */
  createUpload(form: number | string, input: CreateUploadInput, options?: RequestOptions): Promise<WithMeta<Upload>> {
    return this.http.post(path`extensions/forms/${form}/uploads`, input, options);
  }
}

/** The answer of a file field for {@link Forms.submit}: `{ key, filename, mimeType, size }` of an upload. */
export function uploadedFile(upload: Pick<Upload, "key" | "filename" | "mimeType" | "size">): UploadedFile {
  return { key: upload.key, filename: upload.filename, mimeType: upload.mimeType, size: upload.size };
}
