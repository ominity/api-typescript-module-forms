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

/** A published form; `include: "fields"` embeds its fields as `_embedded.formFields`. */
export interface Form extends HalResource {
  id: number;
  name: string;
  title: string;
  description: string | null;
  publishedAt: string | null;
  updatedAt: string;
  _embedded?: { formFields?: FormField[] | undefined; [key: string]: unknown } | undefined;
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

/** Asks for an upload of a file field (`POST extensions/forms/{form}/uploads`). */
export interface CreateUploadInput {
  /** The name of a file field of the form. */
  field: string;
  filename: string;
  /** The file's type (`application/pdf`); must be one the field allows and match the file name's extension. */
  mimeType: string;
  /** Bytes. */
  size: number;
}

/**
 * A presigned upload (201): `PUT` the file to `url` with `headers` before `expiresAt`, then submit the form with
 * {@link uploadedFile}(upload) as the field's answer. The field's rules limit size and type (10 MB and common
 * documents and images when it has none; never above 25 MB, never HTML, SVG or scripts).
 */
export interface Upload {
  /** The storage key; part of the field's answer. */
  key: string;
  url: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresAt: string;
  field: string;
  filename: string;
  mimeType: string;
  size: number;
  [key: string]: unknown;
}

/** The answer of a file field in a submission's `data`. */
export interface UploadedFile {
  key: string;
  filename: string;
  mimeType: string;
  size: number;
}
