/**
 * Forms on the Channel API (`modules/core/Forms`: `FormResource`, `FormFieldResource`, `SubmissionResource`
 * `channelFields()`).
 */

import type { HalResource } from "@ominity/api-typescript/module-kit";

export interface FormFieldOption {
  value: string;
  label: string;
  icon?: string | null | undefined;
  isDefault?: boolean | undefined;
  order?: number | undefined;
  [key: string]: unknown;
}

export interface FormFieldValidationRule {
  rule: string;
  message?: string | null | undefined;
  [key: string]: unknown;
}

export interface FormFieldValidation {
  isRequired: boolean;
  minLength?: number | null | undefined;
  maxLength?: number | null | undefined;
  rules: FormFieldValidationRule[];
  message: string;
  [key: string]: unknown;
}

export interface FormFieldCss {
  classes?: string | null | undefined;
  id?: string | null | undefined;
  style?: string | null | undefined;
}

export interface FormField extends HalResource {
  id: number;
  formId: number;
  /** `text`, `email`, `select`, `checkbox`, `file`, … */
  type: string;
  /** The key of the answer in a submission's `data`. */
  name: string;
  label: string;
  isLabelVisible: boolean;
  placeholder: string | null;
  helper: string | null;
  defaultValue: string | null;
  width: string | null;
  isInline: boolean;
  css: FormFieldCss | null;
  validation: FormFieldValidation | null;
  options: FormFieldOption[] | string[] | Record<string, unknown> | null;
  order: number;
}

/** A published form; `include: "fields"` embeds its fields as `_embedded.form_fields`. */
export interface Form extends HalResource {
  id: number;
  name: string;
  title: string;
  description: string | null;
  publishedAt: string | null;
  updatedAt: string;
  _embedded?: { form_fields?: FormField[] | undefined; [key: string]: unknown } | undefined;
}

export interface SubmitInput {
  /** Answers by field name. */
  data: Record<string, unknown>;
  /** The reCAPTCHA token when the form has a captcha (checked against the visitor's IP). */
  recaptchaToken?: string | undefined;
}

/** A submission; its answers are not returned. */
export interface Submission extends HalResource {
  id: number;
  formId: number;
  createdAt: string;
}

/**
 * Asks for an upload of a file field.
 *
 * Source: route contract §10.5 of channel-api-clients.md (`POST forms/{form}/uploads`, a presigned upload within the
 * field's size and type limits); not built in the platform when this was written.
 */
export interface CreateUploadInput {
  /** The name of the file field. */
  field: string;
  filename: string;
  contentType: string;
  /** Bytes. */
  size: number;
}

/**
 * A presigned upload: send the file with `method` to `url` with `headers`, then put `token` (or the value the
 * platform names) in the submission's `data` for the field. Source: route contract §10.5.
 */
export interface Upload extends HalResource {
  url: string;
  method?: string | undefined;
  headers?: Record<string, string> | undefined;
  token?: string | undefined;
  expiresAt?: string | undefined;
}
