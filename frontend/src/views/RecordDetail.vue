<template>
  <div class="record-detail">
    <div class="page-header">
      <h1 class="page-title">记录详情</h1>
      <div class="flex gap-8">
        <button v-if="!editing" class="btn btn-primary" @click="handleEdit">编辑</button>
        <button v-if="editing" class="btn btn-primary" :disabled="saving" @click="handleSave">
          {{ saving ? '保存中...' : '保存' }}
        </button>
        <button v-if="editing" class="btn btn-default" @click="handleCancel">取消</button>
        <router-link to="/records" class="btn btn-default">返回</router-link>
      </div>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <template v-else-if="record">
      <div v-if="record.schemaChanged" class="compatibility-warning">
        <h4>⚠️ Schema已变更</h4>
        <p>此记录使用的Schema版本(v{{ record.schemaVersion }})与当前版本(v{{ record.currentSchemaVersion }})不一致。</p>
        <ul v-if="record.compatibilityMessages && record.compatibilityMessages.length > 0">
          <li v-for="(msg, index) in record.compatibilityMessages" :key="index">{{ msg }}</li>
        </ul>
        <p>建议：查看记录时使用原始Schema渲染，编辑时使用当前Schema。</p>
      </div>

      <div class="card">
        <div class="info-row">
          <span class="info-label">模板名称：</span>
          <span>{{ record.templateName }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Schema版本：</span>
          <span>v{{ record.schemaVersion }}</span>
          <span v-if="record.schemaChanged" class="badge badge-warning">已变更</span>
        </div>
        <div class="info-row">
          <span class="info-label">提交时间：</span>
          <span>{{ formatDate(record.createdAt) }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">更新时间：</span>
          <span>{{ formatDate(record.updatedAt) }}</span>
        </div>
      </div>

      <div class="card">
        <h3>表单数据</h3>
        <DynamicForm
          ref="formRef"
          :schema="record.schemaSnapshot"
          v-model="formData"
          :readonly="!editing"
          @validate="handleValidate"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api } from '@/services/api'
import { FormRecordDetail, ValidationError } from '@/types'
import DynamicForm from '@/components/DynamicForm.vue'

const router = useRouter()
const route = useRoute()

const record = ref<FormRecordDetail | null>(null)
const formData = ref<Record<string, any>>({})
const loading = ref(false)
const editing = ref(false)
const saving = ref(false)
const formRef = ref<InstanceType<typeof DynamicForm> | null>(null)
const validationErrors = ref<ValidationError[]>([])

const loadRecord = async () => {
  loading.value = true
  try {
    const response = await api.getRecord(route.params.id as string)
    if (response.code === 0) {
      record.value = response.data
      formData.value = JSON.parse(JSON.stringify(response.data.data))
    } else {
      alert(response.message)
      router.push('/records')
    }
  } catch (e: any) {
    alert(e.message)
    router.push('/records')
  } finally {
    loading.value = false
  }
}

const handleValidate = (errors: ValidationError[]) => {
  validationErrors.value = errors
}

const handleEdit = () => {
  editing.value = true
}

const handleSave = async () => {
  if (!formRef.value?.isValid()) {
    alert('请检查表单填写是否正确')
    return
  }

  saving.value = true

  try {
    const response = await api.updateRecord(route.params.id as string, {
      data: formData.value,
    })

    if (response.code === 0) {
      alert('保存成功')
      editing.value = false
      loadRecord()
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
  editing.value = false
  formData.value = JSON.parse(JSON.stringify(record.value?.data || {}))
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadRecord()
})
</script>

<style scoped>
.compatibility-warning {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 20px;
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

.info-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #666;
  width: 100px;
}
</style>
