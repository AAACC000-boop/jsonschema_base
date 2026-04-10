<template>
  <div class="dynamic-form">
    <div v-for="field in schema.fields" :key="field.key" class="form-group">
      <label class="form-label">
        {{ field.label }}
        <span v-if="field.required" class="required">*</span>
      </label>

      <template v-if="field.type === 'string'">
        <input
          v-model="formData[field.key]"
          type="text"
          class="form-input"
          :placeholder="field.placeholder"
          :disabled="readonly"
          @blur="validateField(field)"
        />
      </template>

      <template v-else-if="field.type === 'number'">
        <input
          v-model.number="formData[field.key]"
          type="number"
          class="form-input"
          :placeholder="field.placeholder"
          :disabled="readonly"
          @blur="validateField(field)"
        />
      </template>

      <template v-else-if="field.type === 'boolean'">
        <div class="form-checkbox">
          <input
            v-model="formData[field.key]"
            type="checkbox"
            :disabled="readonly"
          />
          <span>是</span>
        </div>
      </template>

      <template v-else-if="field.type === 'select'">
        <select
          v-model="formData[field.key]"
          class="form-select"
          :disabled="readonly"
          @blur="validateField(field)"
        >
          <option value="">请选择</option>
          <option v-for="option in field.options" :key="option" :value="option">
            {{ option }}
          </option>
        </select>
      </template>

      <template v-else-if="field.type === 'textarea'">
        <textarea
          v-model="formData[field.key]"
          class="form-input form-textarea"
          :placeholder="field.placeholder"
          :disabled="readonly"
          @blur="validateField(field)"
        ></textarea>
      </template>

      <template v-else-if="field.type === 'array<string>'">
        <div class="array-field">
          <div v-for="(item, index) in (formData[field.key] || [])" :key="index" class="array-item">
            <input
              v-model="formData[field.key][index]"
              type="text"
              class="form-input"
              :disabled="readonly"
              @blur="validateField(field)"
            />
            <button
              v-if="!readonly"
              type="button"
              class="btn btn-danger btn-sm"
              @click="removeArrayItem(field.key, index)"
            >
              删除
            </button>
          </div>
          <button
            v-if="!readonly"
            type="button"
            class="btn btn-default"
            @click="addArrayItem(field.key)"
          >
            添加项
          </button>
        </div>
      </template>

      <div v-if="errors[field.key]" class="error-message">
        {{ errors[field.key] }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted } from 'vue'
import { FormSchema, SchemaField, ValidationError } from '@/types'

const props = defineProps<{
  schema: FormSchema
  modelValue?: Record<string, any>
  readonly?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: Record<string, any>): void
  (e: 'validate', errors: ValidationError[]): void
}>()

const formData = reactive<Record<string, any>>({})
const errors = reactive<Record<string, string>>({})

onMounted(() => {
  initFormData()
})

watch(
  () => props.modelValue,
  () => {
    initFormData()
  },
  { deep: true }
)

watch(
  () => formData,
  (val) => {
    emit('update:modelValue', { ...val })
    validateAll()
  },
  { deep: true }
)

const initFormData = () => {
  props.schema.fields.forEach((field) => {
    if (props.modelValue && props.modelValue[field.key] !== undefined) {
      formData[field.key] = props.modelValue[field.key]
    } else if (field.defaultValue !== undefined) {
      formData[field.key] = field.defaultValue
    } else {
      formData[field.key] = getDefaultValue(field.type)
    }
  })
}

const getDefaultValue = (type: string): any => {
  switch (type) {
    case 'string':
    case 'textarea':
    case 'select':
      return ''
    case 'number':
      return 0
    case 'boolean':
      return false
    case 'array<string>':
      return []
    default:
      return null
  }
}

const validateField = (field: SchemaField) => {
  const value = formData[field.key]
  const error = validateValue(value, field)
  
  if (error) {
    errors[field.key] = error
  } else {
    delete errors[field.key]
  }
  
  emitErrors()
}

const validateValue = (value: any, field: SchemaField): string | null => {
  if (value === undefined || value === null || value === '' || 
      (Array.isArray(value) && value.length === 0)) {
    if (field.required) {
      return `${field.label}是必填项`
    }
    return null
  }

  if (field.validators) {
    if (field.type === 'string' || field.type === 'textarea') {
      if (typeof value === 'string') {
        if (field.validators.minLength && value.length < field.validators.minLength) {
          return `${field.label}长度不能小于${field.validators.minLength}`
        }
        if (field.validators.maxLength && value.length > field.validators.maxLength) {
          return `${field.label}长度不能大于${field.validators.maxLength}`
        }
      }
    }

    if (field.type === 'number') {
      if (typeof value === 'number') {
        if (field.validators.min !== undefined && value < field.validators.min) {
          return `${field.label}不能小于${field.validators.min}`
        }
        if (field.validators.max !== undefined && value > field.validators.max) {
          return `${field.label}不能大于${field.validators.max}`
        }
      }
    }

    if (field.type === 'array<string>') {
      if (Array.isArray(value)) {
        if (field.validators.minLength && value.length < field.validators.minLength) {
          return `${field.label}至少需要${field.validators.minLength}项`
        }
        if (field.validators.maxLength && value.length > field.validators.maxLength) {
          return `${field.label}最多只能有${field.validators.maxLength}项`
        }
      }
    }
  }

  if (field.type === 'select' && field.options) {
    if (!field.options.includes(value)) {
      return `${field.label}必须是有效选项`
    }
  }

  return null
}

const validateAll = () => {
  props.schema.fields.forEach((field) => {
    validateField(field)
  })
}

const emitErrors = () => {
  const errorList: ValidationError[] = Object.keys(errors).map((key) => ({
    field: key,
    message: errors[key],
  }))
  emit('validate', errorList)
}

const addArrayItem = (key: string) => {
  if (!formData[key]) {
    formData[key] = []
  }
  formData[key].push('')
}

const removeArrayItem = (key: string, index: number) => {
  formData[key].splice(index, 1)
}

const isValid = (): boolean => {
  validateAll()
  return Object.keys(errors).length === 0
}

defineExpose({
  isValid,
  validateAll,
})
</script>

<style scoped>
.dynamic-form {
  padding: 20px;
}

.required {
  color: #ff4d4f;
  margin-left: 4px;
}

.array-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.array-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.array-item .form-input {
  flex: 1;
}
</style>
