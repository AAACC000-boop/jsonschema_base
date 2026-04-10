<template>
  <div class="record-list">
    <div class="page-header">
      <h1 class="page-title">填写记录</h1>
    </div>

    <div class="card">
      <div class="search-bar">
        <select v-model="filterTemplateId" class="form-select" @change="loadRecords">
          <option value="">全部模板</option>
          <option v-for="template in templates" :key="template.id" :value="template.id">
            {{ template.name }}
          </option>
        </select>
      </div>

      <div v-if="loading" class="loading">加载中...</div>

      <div v-else-if="records.length === 0" class="empty">
        暂无记录
      </div>

      <table v-else class="table">
        <thead>
          <tr>
            <th>模板名称</th>
            <th>Schema版本</th>
            <th>状态</th>
            <th>提交时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in records" :key="record.id">
            <td>{{ getTemplateName(record.templateId) }}</td>
            <td>v{{ record.schemaVersion }}</td>
            <td>
              <span :class="['badge', getRecordStatus(record).class]">
                {{ getRecordStatus(record).text }}
              </span>
            </td>
            <td>{{ formatDate(record.createdAt) }}</td>
            <td>
              <div class="flex gap-8">
                <router-link :to="`/records/${record.id}`" class="btn btn-primary btn-sm">
                  查看
                </router-link>
                <button class="btn btn-danger btn-sm" @click="handleDelete(record.id)">
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="total > pageSize" class="pagination">
        <button class="btn btn-default" :disabled="page === 1" @click="changePage(page - 1)">
          上一页
        </button>
        <span>第 {{ page }} 页 / 共 {{ totalPages }} 页</span>
        <button class="btn btn-default" :disabled="page >= totalPages" @click="changePage(page + 1)">
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api } from '@/services/api'
import { FormRecord, FormTemplate } from '@/types'

const records = ref<FormRecord[]>([])
const templates = ref<FormTemplate[]>([])
const loading = ref(false)
const filterTemplateId = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const loadTemplates = async () => {
  try {
    const response = await api.getTemplates({ pageSize: 100 })
    if (response.code === 0) {
      templates.value = response.data.list
    }
  } catch (e) {
    console.error(e)
  }
}

const loadRecords = async () => {
  loading.value = true
  try {
    const response = await api.getRecords({
      page: page.value,
      pageSize: pageSize.value,
      templateId: filterTemplateId.value || undefined,
    })
    if (response.code === 0) {
      records.value = response.data.list
      total.value = response.data.total
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const getTemplateName = (templateId: string): string => {
  const template = templates.value.find((t) => t.id === templateId)
  return template?.name || '未知模板'
}

const getRecordStatus = (record: FormRecord): { text: string; class: string } => {
  const template = templates.value.find((t) => t.id === record.templateId)
  if (!template) {
    return { text: '模板已删除', class: 'badge-error' }
  }
  if (template.schemaVersion !== record.schemaVersion) {
    return { text: 'Schema已变更', class: 'badge-warning' }
  }
  return { text: '正常', class: 'badge-success' }
}

const handleDelete = async (id: string) => {
  if (!confirm('确定要删除此记录吗？')) {
    return
  }

  try {
    const response = await api.deleteRecord(id)
    if (response.code === 0) {
      loadRecords()
    }
  } catch (e: any) {
    alert(e.message)
  }
}

const changePage = (newPage: number) => {
  page.value = newPage
  loadRecords()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadTemplates()
  loadRecords()
})
</script>

<style scoped>
.search-bar {
  margin-bottom: 20px;
}

.search-bar .form-select {
  max-width: 200px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 12px;
}
</style>
