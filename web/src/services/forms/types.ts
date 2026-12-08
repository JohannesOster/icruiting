// import {FormFieldComponent} from 'pages/Dashboard/Jobs/FormBuilder/types';
type FormFieldComponent = string;
export type FormCategory = 'application' | 'screening' | 'assessment' | 'onboarding';
export enum FormFieldIntent {
  aggregate = 'aggregate',
  countDistinct = 'count_distinct',
  sumUp = 'sum_up',
}
export type FormFieldVisibility = 'all' | 'authenticated' | 'admin';

type FormFieldBase = {
  rowIndex: number;
  component: FormFieldComponent;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  description?: string;
  required?: boolean;
  options?: {label: string; value: string}[];
  editable?: boolean;
  deletable?: boolean;
  jobRequirementId?: string;
  intent?: FormFieldIntent;
  props?: {[key: string]: any};
  visibility: FormFieldVisibility;
};

export type FormField = {formId: string; formFieldId: string} & FormFieldBase;

export type TForm = {
  formId: string;
  formCategory: FormCategory;
  formTitle?: string;
  jobId: string;
  formFields: FormField[];
  replicaOf?: string;
};

export type TFormRequest = {
  formId: string;
  formCategory: FormCategory;
  formTitle?: string;
  jobId: string;
  formFields: FormFieldBase[];
  replicaOf?: string;
};

/** A form still embedded through the old API host somewhere (JO-85). */
export type TLegacyEmbed = {
  formId: string;
  /** When the old snippet last loaded the form (ISO). */
  seenAt: string;
  /** The embedding page, host and path, when the browser said. */
  seenOn: string | null;
  /** The date customers are told to replace the snippet by (YYYY-MM-DD). */
  deadline: string;
};
