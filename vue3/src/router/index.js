import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/user'
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../views/admin/dashboard/AdminLayout.vue'),
    children: [
      {
        path: '',
        redirect: '/admin/login'
      },
      {
        path: 'login',
        name: 'AdminLogin',
        component: () => import('../views/admin/auth/AdminLogin.vue')
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('../views/admin/dashboard/AdminDashboard.vue'),
        meta: { requiresAuth: true },
        redirect: '/admin/dashboard/config',
        children: [
          {
            path: 'config',
            name: 'AdminConfig',
            component: () => import('../views/admin/management/ConfigPage.vue')
          },
          {
            path: 'import',
            name: 'AdminImport',
            component: () => import('../views/admin/management/ImportPage.vue')
          },
          {
            path: 'orders',
            name: 'AdminOrders',
            component: () => import('../views/admin/management/OrdersPage.vue')
          },
          {
            path: 'logs',
            name: 'AdminLogs',
            component: () => import('../views/admin/management/LogsPage.vue')
          },
          {
            path: 'trend',
            name: 'AdminTrend',
            component: () => import('../views/admin/management/TrendPage.vue')
          },
          {
            path: 'company_analysis',
            name: 'AdminCompanyAnalysis',
            component: () => import('../views/admin/analysis/CompanyAnalysisPage.vue')
          },
          {
            path: 'tags',
            name: 'AdminTags',
            component: () => import('../views/admin/management/TagsPage.vue')
          }
        ]
      }
    ]
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('../views/user/dashboard/UserLayout.vue'),
    children: [
      {
        path: '',
        redirect: '/user/login'
      },
      {
        path: 'login',
        name: 'UserLogin',
        component: () => import('../views/user/auth/UserLogin.vue')
      },
      {
        path: 'dashboard',
        name: 'UserDashboard',
        component: () => import('../views/user/dashboard/UserDashboard.vue')
      },
      {
        path: 'settings',
        name: 'UserSettings',
        component: () => import('../views/user/settings/UserSettings.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from) => {
  const admin_token = localStorage.getItem('admin_token')
  const user_id = localStorage.getItem('user_id')
  
  if (to.path.startsWith('/admin')) {
    if (to.meta.requiresAuth && !admin_token) {
      return '/admin/login'
    }
  } else if (to.path.startsWith('/user')) {
    if (to.path !== '/user/login' && !user_id) {
      return '/user/login'
    }
  }
})

export default router
