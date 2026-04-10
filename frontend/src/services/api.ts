import axios, { AxiosInstance, AxiosRequestConfig } from 'axios'
import { ApiResponse, LoginResponse, FormTemplate, FormRecord, FormRecordDetail, PagedData } from '@/types'

class ApiService {
  private instance: AxiosInstance

  constructor() {
    this.instance = axios.create({
      baseURL: '/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })

    this.instance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    this.instance.interceptors.response.use(
      (response) => {
        return response.data
      },
      (error) => {
        const message = error.response?.data?.message || error.message || '请求失败'
        return Promise.reject(new Error(message))
      }
    )
  }

  async login(username: string): Promise<ApiResponse<LoginResponse>> {
    return this.instance.post('/user/login', { username })
  }

  async createTemplate(data: { name: string; schema: any; description?: string }): Promise<ApiResponse<FormTemplate>> {
    return this.instance.post('/form-template', data)
  }

  async updateTemplate(id: string, data: { name?: string; schema?: any; description?: string }): Promise<ApiResponse<FormTemplate>> {
    return this.instance.put(`/form-template/${id}`, data)
  }

  async deleteTemplate(id: string): Promise<ApiResponse<null>> {
    return this.instance.delete(`/form-template/${id}`)
  }

  async getTemplate(id: string): Promise<ApiResponse<FormTemplate>> {
    return this.instance.get(`/form-template/${id}`)
  }

  async getTemplates(params: { page?: number; pageSize?: number; keyword?: string }): Promise<ApiResponse<PagedData<FormTemplate>>> {
    return this.instance.get('/form-template', { params })
  }

  async checkCompatibility(id: string, schema: any): Promise<ApiResponse<{ compatible: boolean; messages: string[] }>> {
    return this.instance.post(`/form-template/${id}/check-compatibility`, { schema })
  }

  async createRecord(data: { templateId: string; data: Record<string, any> }): Promise<ApiResponse<FormRecord>> {
    return this.instance.post('/form-record', data)
  }

  async updateRecord(id: string, data: { data: Record<string, any> }): Promise<ApiResponse<FormRecord>> {
    return this.instance.put(`/form-record/${id}`, data)
  }

  async deleteRecord(id: string): Promise<ApiResponse<null>> {
    return this.instance.delete(`/form-record/${id}`)
  }

  async getRecord(id: string): Promise<ApiResponse<FormRecordDetail>> {
    return this.instance.get(`/form-record/${id}`)
  }

  async getRecords(params: { page?: number; pageSize?: number; templateId?: string }): Promise<ApiResponse<PagedData<FormRecord>>> {
    return this.instance.get('/form-record', { params })
  }
}

export const api = new ApiService()
