<template>
  <div class="template-list">
    <div class="page-header">
      <h1 class="page-title">表单模板</h1>
      <router-link to="/templates/create" class="btn btn-primary">创建模板</router-link>
    </div>

    <div class="card">
      <div class="search-bar">
        <input
          v-model="keyword"
          type="text"
          class="form-input"
          placeholder="搜索模板名称"
          @keyup.enter="loadTemplates"
        />
        <button class="btn btn-primary" @click="loadTemplates">搜索</button>
      </div>

      <div v-if="loading" class="loading">加载中...</div>

      <div v-else-if="templates.length === 0" class="empty">
        暂无模板
      </div>

      <table v-else class="table">
        <thead>
          <tr>
            <th>模板名称</th>
            <th>描述</th>
            <th>字段数量</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="template in templates" :key="template.id">
            <td>{{ template.name }}</td>
            <td>{{ template.description || '-' }}</td>
            <td>{{ template.schema.fields.length }}</td>
            <td>{{ formatDate(template.createdAt) }}</td>
            <td>
              <div class="flex gap-8">
                <router-link :to="`/templates/${template.id}/fill`" class="btn btn-primary btn-sm">
                  填写
                </router-link>
                <router-link :to="`/templates/${template.id}/edit`" class="btn btn-default btn-sm">
                  编辑
                </router-link>
                <button class="btn btn-danger btn-sm" @click="handleDelete(template.id)">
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
import { FormTemplate } from '@/types'

const templates = ref<FormTemplate[]>([])
const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const loadTemplates = async () => {
  loading.value = true
  try {
    const response = await api.getTemplates({
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
    })
    if (response.code === 0) {
      templates.value = response.data.list
      total.value = response.data.total
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const handleDelete = async (id: string) => {
  if (!confirm('确定要删除此模板吗？')) {
    return
  }

  try {
    const response = await api.deleteTemplate(id)
    if (response.code === 0) {
      loadTemplates()
    }
  } catch (e: any) {
    alert(e.message)
  }
}

const changePage = (newPage: number) => {
  page.value = newPage
  loadTemplates()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadTemplates()
})
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.search-bar .form-input {
  max-width: 300px;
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
