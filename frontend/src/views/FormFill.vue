<template>
  <div class="form-fill">
    <div class="page-header">
      <h1 class="page-title">填写表单 - {{ template?.name }}</h1>
      <router-link to="/templates" class="btn btn-default">返回</router-link>
    </div>

    <div v-if="loading" class="loading">加载中...</div>

    <div v-else-if="template" class="card">
      <div v-if="template.description" class="template-description">
        {{ template.description }}
      </div>

      <DynamicForm
        ref="formRef"
        :schema="template.schema"
        v-model="formData"
        @validate="handleValidate"
      />

      <div class="form-actions">
        <button class="btn btn-primary" :disabled="submitting" @click="handleSubmit">
          {{ submitting ? '提交中...' : '提交' }}
        </button>
        <button class="btn btn-default" @click="handleReset">重置</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api } from '@/services/api'
import { FormTemplate, ValidationError } from '@/types'
import DynamicForm from '@/components/DynamicForm.vue'

const router = useRouter()
const route = useRoute()

const template = ref<FormTemplate | null>(null)
const formData = ref<Record<string, any>>({})
const loading = ref(false)
const submitting = ref(false)
const formRef = ref<InstanceType<typeof DynamicForm> | null>(null)
const validationErrors = ref<ValidationError[]>([])

const loadTemplate = async () => {
  loading.value = true
  try {
    const response = await api.getTemplate(route.params.id as string)
    if (response.code === 0) {
      template.value = response.data
    } else {
      alert(response.message)
      router.push('/templates')
    }
  } catch (e: any) {
    alert(e.message)
    router.push('/templates')
  } finally {
    loading.value = false
  }
}

const handleValidate = (errors: ValidationError[]) => {
  validationErrors.value = errors
}

const handleSubmit = async () => {
  if (!formRef.value?.isValid()) {
    alert('请检查表单填写是否正确')
    return
  }

  submitting.value = true

  try {
    const response = await api.createRecord({
      templateId: route.params.id as string,
      data: formData.value,
    })

    if (response.code === 0) {
      alert('提交成功')
      router.push('/records')
    } else {
      alert(response.message)
    }
  } catch (e: any) {
    alert(e.message)
  } finally {
    submitting.value = false
  }
}

const handleReset = () => {
  formData.value = {}
  if (formRef.value) {
    formRef.value.validateAll()
  }
}

onMounted(() => {
  loadTemplate()
})
</script>

<style scoped>
.template-description {
  background: #f5f5f5;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 20px;
  color: #666;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}
</style>
