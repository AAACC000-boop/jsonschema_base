import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/services/api'
import { User } from '@/types'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)

  const isLoggedIn = () => {
    return !!token.value
  }

  const login = async (username: string) => {
    const response = await api.login(username)
    if (response.code === 0) {
      user.value = response.data.user
      token.value = response.data.token
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response
  }

  const logout = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  const initFromStorage = () => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (storedToken && storedUser) {
      token.value = storedToken
      user.value = JSON.parse(storedUser)
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    logout,
    initFromStorage,
  }
})
