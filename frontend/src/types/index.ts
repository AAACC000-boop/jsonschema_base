export enum FieldType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  TEXTAREA = 'textarea',
  ARRAY_STRING = 'array<string>',
}

export interface ValidatorConfig {
  min?: number
  max?: number
  minLength?: number
  maxLength?: number
}

export interface SchemaField {
  key: string
  label: string
  type: FieldType
  required: boolean
  defaultValue?: any
  placeholder?: string
  validators?: ValidatorConfig
  options?: string[]
  optionsText?: string
}

export interface FormSchema {
  version: number
  fields: SchemaField[]
}

export interface FormTemplate {
  id: string
  name: string
  userId: string
  schema: FormSchema
  schemaVersion: number
  description: string
  createdAt: string
  updatedAt: string
}

export interface FormRecord {
  id: string
  templateId: string
  userId: string
  data: Record<string, any>
  schemaVersion: number
  schemaSnapshot: FormSchema
  createdAt: string
  updatedAt: string
}

export interface FormRecordDetail extends FormRecord {
  templateName: string
  templateSchema: FormSchema
  currentSchemaVersion: number
  schemaChanged: boolean
  compatibilityMessages?: string[]
}

export interface User {
  id: string
  username: string
  createdAt: string
  updatedAt: string
}

export interface LoginResponse {
  user: User
  token: string
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
}

export interface PagedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface ValidationError {
  field: string
  message: string
  value?: any
}
