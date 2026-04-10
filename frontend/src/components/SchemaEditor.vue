<template>
  <div class="schema-editor">
    <div class="editor-header">
      <h3>字段列表</h3>
      <button class="btn btn-primary" @click="addField">添加字段</button>
    </div>
    
    <div v-if="schema.fields.length === 0" class="empty">
      暂无字段，请点击"添加字段"按钮创建
    </div>

    <div v-else class="fields-list">
      <div v-for="(field, index) in schema.fields" :key="index" class="field-item">
        <div class="field-header">
          <span class="field-index">字段 {{ index + 1 }}</span>
          <button class="btn btn-danger btn-sm" @click="removeField(index)">删除</button>
        </div>

        <div class="field-body">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">字段Key *</label>
              <input
                v-model="field.key"
                type="text"
                class="form-input"
                placeholder="字段唯一标识"
              />
            </div>
            <div class="form-group">
              <label class="form-label">字段标签 *</label>
              <input
                v-model="field.label"
                type="text"
                class="form-input"
                placeholder="显示名称"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">字段类型 *</label>
              <select v-model="field.type" class="form-select">
                <option v-for="type in fieldTypes" :key="type.value" :value="type.value">
                  {{ type.label }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">是否必填</label>
              <div class="form-checkbox">
                <input v-model="field.required" type="checkbox" />
                <span>必填</span>
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">默认值</label>
              <input
                v-model="field.defaultValue"
                type="text"
                class="form-input"
                placeholder="默认值"
              />
            </div>
            <div class="form-group">
              <label class="form-label">占位符</label>
              <input
                v-model="field.placeholder"
                type="text"
                class="form-input"
                placeholder="输入提示"
              />
            </div>
          </div>

          <div v-if="field.type === 'select'" class="form-group">
            <label class="form-label">选项列表 *</label>
            <input
              v-model="field.optionsText"
              type="text"
              class="form-input"
              placeholder="选项1,选项2,选项3（用逗号分隔）"
              @blur="parseOptions(field)"
            />
          </div>

          <div v-if="needsValidation(field.type)" class="validators-section">
            <div v-if="!field.validators" class="validators-toggle">
              <button type="button" class="btn btn-default btn-sm" @click="ensureValidators(field)">
                添加验证规则
              </button>
            </div>
            <template v-else>
              <h4>验证规则</h4>
              <div class="form-row">
                <div v-if="field.type === 'number'" class="form-group">
                  <label class="form-label">最小值</label>
                  <input
                    v-model.number="field.validators.min"
                    type="number"
                    class="form-input"
                    placeholder="最小值"
                  />
                </div>
                <div v-if="field.type === 'number'" class="form-group">
                  <label class="form-label">最大值</label>
                  <input
                    v-model.number="field.validators.max"
                    type="number"
                    class="form-input"
                    placeholder="最大值"
                  />
                </div>
                <div v-if="['string', 'textarea', 'array<string>'].includes(field.type)" class="form-group">
                  <label class="form-label">最小长度</label>
                  <input
                    v-model.number="field.validators.minLength"
                    type="number"
                    min="0"
                    class="form-input"
                    placeholder="最小长度（不能为负数）"
                    @input="ensureNonNegative(field.validators, 'minLength')"
                  />
                </div>
                <div v-if="['string', 'textarea', 'array<string>'].includes(field.type)" class="form-group">
                  <label class="form-label">最大长度</label>
                  <input
                    v-model.number="field.validators.maxLength"
                    type="number"
                    min="0"
                    class="form-input"
                    placeholder="最大长度（不能为负数）"
                    @input="ensureNonNegative(field.validators, 'maxLength')"
                  />
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { FormSchema, SchemaField, FieldType } from '@/types'

const props = defineProps<{
  modelValue: FormSchema
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: FormSchema): void
}>()

const schema = reactive<FormSchema>({
  version: props.modelValue?.version || 1,
  fields: props.modelValue?.fields || [],
})

const fieldTypes = [
  { label: '文本', value: FieldType.STRING },
  { label: '数字', value: FieldType.NUMBER },
  { label: '布尔值', value: FieldType.BOOLEAN },
  { label: '下拉选择', value: FieldType.SELECT },
  { label: '多行文本', value: FieldType.TEXTAREA },
  { label: '字符串数组', value: FieldType.ARRAY_STRING },
]

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      schema.version = newVal.version || 1
      schema.fields = JSON.parse(JSON.stringify(newVal.fields || []))
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => schema,
  (val) => {
    emit('update:modelValue', JSON.parse(JSON.stringify(val)))
  },
  { deep: true }
)

const needsValidation = (type: FieldType): boolean => {
  return [FieldType.STRING, FieldType.NUMBER, FieldType.TEXTAREA, FieldType.ARRAY_STRING].includes(type)
}

const ensureValidators = (field: SchemaField) => {
  if (!field.validators) {
    field.validators = {}
  }
}

const addField = () => {
  schema.fields.push({
    key: '',
    label: '',
    type: FieldType.STRING,
    required: false,
  })
}

const removeField = (index: number) => {
  schema.fields.splice(index, 1)
}

const parseOptions = (field: any) => {
  if (field.optionsText) {
    field.options = field.optionsText.split(',').map((s: string) => s.trim()).filter((s: string) => s)
  } else {
    field.options = []
  }
}

const ensureNonNegative = (validators: any, key: 'minLength' | 'maxLength') => {
  if (validators[key] !== undefined && validators[key] < 0) {
    validators[key] = 0
  }
}
</script>

<style scoped>
.schema-editor {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.editor-header h3 {
  font-size: 16px;
  font-weight: 600;
}

.fields-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-item {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
}

.field-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}

.field-index {
  font-weight: 500;
  color: #666;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 12px;
}

.field-body {
  padding: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.validators-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed #e8e8e8;
}

.validators-toggle {
  text-align: center;
}

.validators-section h4 {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
  color: #666;
}
</style>
