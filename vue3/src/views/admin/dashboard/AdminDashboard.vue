<template>
  <div class="admin_dashboard">
    <div class="header">
      <h1>管理员后台</h1>
      <el-button type="danger" @click="handle_logout">退出登录</el-button>
    </div>

    <div class="content">
      <el-tabs v-model="active_tab" type="card" @tab-change="handle_tab_change" class="admin_tabs">
        <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="tab.label" :name="tab.key" />
      </el-tabs>

      <div class="tab_content">
        <router-view v-slot="{ Component }">
          <keep-alive>
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { use_admin_store } from '../../../stores/admin'

const router = useRouter()
const route = useRoute()
const store = use_admin_store()

const tabs = [
  { key: 'config', label: '系统配置' },
  { key: 'import', label: '用户管理' },
  { key: 'orders', label: '点餐记录' },
  { key: 'company_analysis', label: '公司分析' },
  { key: 'tags', label: '标签管理' },
  { key: 'logs', label: '日志记录' },
  { key: 'trend', label: '点餐趋势' }
]

const active_tab = computed({
  get: () => {
    const path = route.path
    const last_segment = path.split('/').pop()
    return tabs.find(t => t.key === last_segment)?.key || 'config'
  },
  set: (val) => {
    router.push(`/admin/dashboard/${val}`)
  }
})

const handle_tab_change = (name) => {
  router.push(`/admin/dashboard/${name}`)
}

const handle_logout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_username')
  router.push('/admin/login')
}

watch(() => route.path, (new_path) => {
  const last_segment = new_path.split('/').pop()
  if (tabs.find(t => t.key === last_segment)) {
    active_tab.value = last_segment
  }
})
</script>

<style scoped>
.admin_dashboard {
  min-height: 100vh;
  background-color: #f0f2f5;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 40px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header h1 {
  color: #333;
  font-size: 18px;
  line-height: 1;
}

.content {
  padding: 30px 40px;
}

.admin_tabs {
  margin-bottom: 20px;
}

.tab_content {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
</style>
