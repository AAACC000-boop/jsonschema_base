<template>
  <div class="template-edit">
    <div class="page-header">
      <h1 class="page-title">{{ isEdit ? '编辑模板' : '创建模板' }}</h1>
      <router-link to="/templates" class="btn btn-default">返回</router-link>
    </div>

    <div class="card">
      <div class="form-group">
        <label class="form-label">模板名称 *</label>
        <input
          v-model="name"
          type="text"
          class="form-input"
          placeholder="请输入模板名称"
        />
      </div>

      <div class="form-group">
        <label class="form-label">模板描述</label>
        <textarea
          v-model="description"
          class="form-input form-textarea"
          placeholder="请输入模板描述"
        ></textarea>
      </div>

      <h3>Schema配置</h3>
      <SchemaEditor v-model="schema" />

      <div v-if="compatibilityWarning" class="compatibility-warning">
        <h4>⚠️ Schema兼容性警告</h4>
        <ul>
          <li v-for="(msg, index) in compatibilityMessages" :key="index">{{ msg }}</li>
        </ul>
        <p>保存后，旧记录可能无法正常显示或编辑。</p>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" :disabled="saving" @click="handleSave">
          {{ saving ? '保存中...' : '保存' }}
        </button>
        <button class="btn btn-default" @click="handleCancel">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api } from '@/services/api'
import { FormSchema, FieldType } from '@/types'
import SchemaEditor from '@/components/SchemaEditor.vue'

const router = useRouter()
const route = useRoute()

const isEdit = computed(() => !!route.params.id)
const templateId = computed(() => route.params.id as string)

const name = ref('')
const description = ref('')
const schema = ref<FormSchema>({
  version: 1,
  fields: [],
})
const saving = ref(false)
const compatibilityWarning = ref(false)
const compatibilityMessages = ref<string[]>([])
const originalSchema = ref<FormSchema | null>(null)
const schemaLoaded = ref(false)

const loadTemplate = async () => {
  if (!isEdit.value) return

  try {
    const response = await api.getTemplate(templateId.value)
    if (response.code === 0) {
      name.value = response.data.name
      description.value = response.data.description
      schema.value = JSON.parse(JSON.stringify(response.data.schema))
      originalSchema.value = JSON.parse(JSON.stringify(response.data.schema))
      schemaLoaded.value = true
    }
  } catch (e: any) {
    alert(e.message)
    router.push('/templates')
  }
}

const checkCompatibility = async () => {
  if (!isEdit.value || !schemaLoaded.value || !originalSchema.value) return

  const schemaChanged = JSON.stringify(schema.value) !== JSON.stringify(originalSchema.value)
  if (!schemaChanged) {
    compatibilityWarning.value = false
    compatibilityMessages.value = []
    return
  }

  try {
    const response = await api.checkCompatibility(templateId.value, schema.value)
    if (response.code === 0) {
      compatibilityWarning.value = !response.data.compatible
      compatibilityMessages.value = response.data.messages
    }
  } catch (e) {
    console.error(e)
  }
}

watch(schema, () => {
  checkCompatibility()
}, { deep: true })

const handleSave = async () => {
  if (!name.value.trim()) {
    alert('请输入模板名称')
    return
  }

  if (schema.value.fields.length === 0) {
    alert('请至少添加一个字段')
    return
  }

  for (const field of schema.value.fields) {
    if (!field.key.trim() || !field.label.trim()) {
      alert('请填写所有字段的Key和标签')
      return
    }
    if (field.type === FieldType.SELECT && (!field.options || field.options.length === 0)) {
      alert(`字段"${field.label}"是选择类型，请配置选项`)
      return
    }
  }

  saving.value = true

  try {
    const data = {
      name: name.value.trim(),
      description: description.value.trim(),
      schema: schema.value,
    }

    let response
    if (isEdit.value) {
      response = await api.updateTemplate(templateId.value, data)
    } else {
      response = await api.createTemplate(data)
    }

    if (response.code === 0) {
      router.push('/templates')
    } else {
      alert(response.message)
    }
  } catch (e: any) {
    alert(e.message)
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.push('/templates')
}

onMounted(() => {
  loadTemplate()
})
</script>

<style scoped>
.template-edit {
  max-width: 900px;
  margin: 0 auto;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.compatibility-warning {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  border-radius: 4px;
  padding: 16px;
  margin-top: 20px;
}

.compatibility-warning h4 {
  color: #d48806;
  margin-bottom: 12px;
}

.compatibility-warning ul {
  margin: 8px 0;
  padding-left: 20px;
}

.compatibility-warning li {
  color: #d48806;
  margin: 4px 0;
}

.compatibility-warning p {
  color: #666;
  font-size: 12px;
  margin-top: 8px;
}
</style>
