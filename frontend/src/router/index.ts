import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
    },
    {
      path: '/',
      name: 'Layout',
      component: () => import('@/layouts/MainLayout.vue'),
      redirect: '/templates',
      children: [
        {
          path: 'templates',
          name: 'TemplateList',
          component: () => import('@/views/TemplateList.vue'),
        },
        {
          path: 'templates/create',
          name: 'TemplateCreate',
          component: () => import('@/views/TemplateEdit.vue'),
        },
        {
          path: 'templates/:id/edit',
          name: 'TemplateEdit',
          component: () => import('@/views/TemplateEdit.vue'),
        },
        {
          path: 'templates/:id/fill',
          name: 'FormFill',
          component: () => import('@/views/FormFill.vue'),
        },
        {
          path: 'records',
          name: 'RecordList',
          component: () => import('@/views/RecordList.vue'),
        },
        {
          path: 'records/:id',
          name: 'RecordDetail',
          component: () => import('@/views/RecordDetail.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.path !== '/login' && !userStore.isLoggedIn()) {
    next('/login')
  } else if (to.path === '/login' && userStore.isLoggedIn()) {
    next('/')
  } else {
    next()
  }
})

export default router
