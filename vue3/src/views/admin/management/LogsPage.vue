<template>
  <div class="logs_page">
    <h2>日志记录</h2>
    <div class="log_tabs">
      <el-radio-group v-model="log_type" @change="handle_log_type_change">
        <el-radio-button value="operation">操作日志</el-radio-button>
        <el-radio-button value="login">登录日志</el-radio-button>
      </el-radio-group>
    </div>
    <div class="filter_area">
      <div class="search_section">
        <el-input
          v-model="search_user_name"
          placeholder="搜索用户名称"
          clearable
          style="width: 200px"
          @clear="handle_search"
          @keyup.enter="handle_search"
        />
        <el-date-picker
          v-model="search_date"
          type="date"
          placeholder="选择日期"
          value-format="YYYY-MM-DD"
          clearable
          style="width: 180px"
          @change="handle_search"
        />
        <el-button type="primary" @click="handle_search">搜索</el-button>
        <el-button @click="handle_reset">重置</el-button>
      </div>
      <div class="action_section">
        <el-button type="danger" size="small" @click="handle_delete_selected" :disabled="selected_ids.length === 0">
          删除选中 ({{ selected_ids.length }})
        </el-button>
        <el-button type="warning" size="small" @click="handle_delete_old_logs">删除一个月前记录</el-button>
      </div>
      <div class="sort_section">
        <label>排序方式：</label>
        <el-select v-model="sort_field" @change="handle_sort" style="width: 120px">
          <el-option label="用户" value="user_name" />
          <el-option label="时间" value="created_at" />
        </el-select>
        <el-select v-model="sort_order" @change="handle_sort" style="width: 100px">
          <el-option label="正序" value="asc" />
          <el-option label="倒序" value="desc" />
        </el-select>
      </div>
    </div>
    <el-skeleton v-if="loading" :rows="10" animated />
    <el-table v-else :data="logs" stripe style="width: 100%" @selection-change="handle_selection_change">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="user_name" label="姓名" />
      <template v-if="log_type === 'operation'">
        <el-table-column prop="operation_type" label="操作类型">
          <template #default="{ row }">
            <span :class="['operation_type', row.operation_type]">
              {{ row.operation_type === 'order' ? '点餐' : '取消点餐' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="operation_date" label="操作日期" />
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      </template>
      <template v-else>
        <el-table-column prop="login_status" label="登录状态">
          <template #default="{ row }">
            <span :class="['login_status', row.login_status]">
              {{ row.login_status === 'success' ? '成功' : '失败' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="ip_address" label="IP地址" min-width="120" show-overflow-tooltip />
        <el-table-column prop="browser_fingerprint" label="浏览器指纹" min-width="120" show-overflow-tooltip />
      </template>
      <el-table-column prop="created_at" label="时间" />
      <template #empty>
        <el-empty description="暂无日志记录" />
      </template>
    </el-table>
    <div v-if="!loading && logs.length > 0" class="pagination">
      <span>共 {{ logs_total }} 条记录</span>
      <el-button @click="handle_prev_page" :disabled="logs_page <= 1">上一页</el-button>
      <span>{{ logs_page }} / {{ logs_total_pages }}</span>
      <el-button @click="handle_next_page" :disabled="logs_page >= logs_total_pages">下一页</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const get_token = () => localStorage.getItem('admin_token')

const logs = ref([])
const logs_total = ref(0)
const logs_page = ref(1)
const logs_total_pages = ref(1)
const loading = ref(false)
const log_type = ref('operation')
const search_user_name = ref('')
const search_date = ref('')
const sort_field = ref('created_at')
const sort_order = ref('desc')
const selected_ids = ref([])
const deleting = ref(false)

const load_logs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: logs_page.value,
      page_size: 100
    })
    
    if (search_user_name.value) {
      params.append('user_name', search_user_name.value)
    }
    
    if (search_date.value) {
      params.append('date', search_date.value)
    }
    
    if (sort_field.value) {
      params.append('sort_field', sort_field.value)
    }
    
    if (sort_order.value) {
      params.append('sort_order', sort_order.value)
    }
    
    const api_path = log_type.value === 'login' ? '/api/login_logs' : '/api/logs'
    const response = await fetch(`${api_path}?${params.toString()}`, {
      headers: { 'Authorization': `Bearer ${get_token()}` }
    })
    const data = await response.json()
    logs.value = data.logs || []
    logs_total.value = data.total || 0
    logs_total_pages.value = data.total_pages || 1
    console.log('加载日志完成:', { count: logs.value.length, total: logs_total.value, page: logs_page.value })
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handle_selection_change = (selection) => {
  selected_ids.value = selection.map(item => item.id)
}

const handle_delete_selected = async () => {
  if (selected_ids.value.length === 0) return

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selected_ids.value.length} 条日志记录吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleting.value = true
    const api_path = log_type.value === 'login' ? '/api/login_logs/delete' : '/api/logs/delete'
    const response = await fetch(api_path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${get_token()}`
      },
      body: JSON.stringify({
        type: log_type.value,
        ids: selected_ids.value
      })
    })
    const data = await response.json()
    console.log('删除响应:', data)
    if (data.message) {
      ElMessage.success(data.message)
      selected_ids.value = []
      logs.value = []
      await load_logs()
    } else {
      ElMessage.error(data.error || '删除失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  } finally {
    deleting.value = false
  }
}

const handle_delete_old_logs = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除一个月前的所有日志记录吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleting.value = true
    const api_path = log_type.value === 'login' ? '/api/login_logs/delete' : '/api/logs/delete'
    const response = await fetch(api_path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${get_token()}`
      },
      body: JSON.stringify({
        type: log_type.value,
        delete_old: true
      })
    })
    const data = await response.json()
    if (data.message) {
      ElMessage.success(data.message)
      load_logs()
    } else {
      ElMessage.error(data.error || '删除失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      console.error(err)
    }
  } finally {
    deleting.value = false
  }
}

const handle_log_type_change = () => {
  logs_page.value = 1
  selected_ids.value = []
  load_logs()
}

const handle_search = () => {
  logs_page.value = 1
  load_logs()
}

const handle_reset = () => {
  search_user_name.value = ''
  search_date.value = ''
  logs_page.value = 1
  selected_ids.value = []
  load_logs()
}

const handle_sort = () => {
  logs_page.value = 1
  load_logs()
}

const handle_prev_page = () => {
  if (logs_page.value > 1) {
    logs_page.value--
    load_logs()
  }
}

const handle_next_page = () => {
  if (logs_page.value < logs_total_pages.value) {
    logs_page.value++
    load_logs()
  }
}

onMounted(() => {
  load_logs()
})

onActivated(() => {
  load_logs()
})
</script>

<style scoped>
.logs_page {
  padding: 20px 0;
}

.logs_page h2 {
  margin-bottom: 20px;
  color: #333;
}

.log_tabs {
  margin-bottom: 20px;
}

.filter_area {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 15px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.search_section {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.action_section {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sort_section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort_section label {
  color: #666;
  font-size: 14px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.pagination span {
  color: #666;
}

.operation_type {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.operation_type.order {
  background-color: #f0f9eb;
  color: #67c23a;
}

.operation_type.cancel {
  background-color: #fef0f0;
  color: #f56c6c;
}

.login_status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.login_status.success {
  background-color: #f0f9eb;
  color: #67c23a;
}

.login_status.failed {
  background-color: #fef0f0;
  color: #f56c6c;
}
</style>
