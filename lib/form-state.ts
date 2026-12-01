export type FormState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

export const EMPTY_FORM_STATE: FormState = { ok: false };
