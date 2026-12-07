export type ArgumentValue = string | number;

export interface BasePathError {
  code: string;
  codes: string[];
  defaultMessage: string;
}

export interface PathError extends BasePathError {
  arguments: (BasePathError | ArgumentValue)[];
  bindingFailure: boolean;
  field: string;
  objectName: string;
  rejectedValue: ArgumentValue;
}

export interface ErrorDetail {
  error?: string;
  errors?: PathError[];
  message: string;
  status?: number;
  timestamp?: string;
}
