<template>
  <div class="orders_page">
    <h2>点餐记录</h2>
    <div class="filter_area">
      <label>筛选日期：</label>
      <el-button @click="go_prev_day">前一天</el-button>
      <el-date-picker
        v-model="filter_date"
        type="date"
        placeholder="选择日期"
        value-format="YYYY-MM-DD"
        @change="handle_filter_change"
      />
      <el-button @click="go_next_day">后一天</el-button>
      <el-button v-if="!is_today" type="success" @click="go_today">今天</el-button>
      <el-button v-if="!is_this_month" type="info" @click="go_this_month">这个月</el-button>
      <el-button type="primary" @click="show_export_dialog = true">导出Excel</el-button>
    </div>
    <div class="today_stats">
      <span>{{ display_date_label }}点餐人数：<strong>{{ filter_date_order_count }}</strong></span>
    </div>
    <el-skeleton v-if="loading" :rows="10" animated />
    <el-table v-else :data="orders" stripe style="width: 100%">
      <el-table-column prop="user_name" label="姓名" />
      <el-table-column prop="amount" label="金额">
        <template #default="{ row }">
          <span class="amount_value">¥{{ row.amount }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      <el-table-column prop="created_at" label="时间" />
      <template #empty>
        <el-empty description="暂无点餐记录" />
      </template>
    </el-table>
    <div v-if="!loading && orders.length > 0" class="pagination">
      <span>共 {{ orders_total }} 条记录</span>
      <el-button @click="handle_prev_page" :disabled="orders_page <= 1">上一页</el-button>
      <span>{{ orders_page }} / {{ orders_total_pages }}</span>
      <el-button @click="handle_next_page" :disabled="orders_page >= orders_total_pages">下一页</el-button>
    </div>

    <el-dialog v-model="show_export_dialog" title="导出Excel" width="500px">
      <div class="export_options">
        <el-radio-group v-model="export_type">
          <el-radio value="today">今天</el-radio>
          <el-radio value="this_month">这个月</el-radio>
          <el-radio value="date_range">日期范围</el-radio>
        </el-radio-group>
        <div v-if="export_type === 'date_range'" class="date_range_picker">
          <el-date-picker
            v-model="export_date_range"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="show_export_dialog = false">取消</el-button>
        <el-button type="primary" @click="handle_do_export" :loading="exporting">导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { ElMessage } from 'element-plus'

const orders = ref([])
const orders_total = ref(0)
const orders_page = ref(1)
const orders_total_pages = ref(1)
const loading = ref(false)
const filter_date = ref(new Date().toISOString().split('T')[0])
const config = ref({})
const filter_date_order_count = ref(0)

const show_export_dialog = ref(false)
const export_type = ref('this_month')
const export_date_range = ref([])
const exporting = ref(false)

const is_today = computed(() => filter_date.value === new Date().toISOString().split('T')[0])

const is_this_month = computed(() => {
  if (!filter_date.value) return false
  const now = new Date()
  const filter = new Date(filter_date.value)
  return now.getFullYear() === filter.getFullYear() && now.getMonth() === filter.getMonth()
})

const display_date_label = computed(() => {
  if (!filter_date.value) return ''
  const today = new Date().toISOString().split('T')[0]
  if (filter_date.value === today) return '今天'
  const date = new Date(filter_date.value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}/${month}/${day}`
})

const get_token = () => localStorage.getItem('admin_token')

const load_config = async () => {
  try {
    const response = await fetch('/api/config', {
      headers: { 'Authorization': `Bearer ${get_token()}` }
    })
    if (response.ok) {
      config.value = await response.json()
    }
  } catch (err) {
    console.error(err)
  }
}

const load_orders = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: orders_page.value,
      page_size: 100
    })
    if (filter_date.value) {
      params.append('date', filter_date.value)
    }
    
    const response = await fetch(`/api/orders?${params.toString()}`, {
      headers: { 'Authorization': `Bearer ${get_token()}` }
    })
    const data = await response.json()
    orders.value = data.orders || []
    orders_total.value = data.total || 0
    orders_total_pages.value = data.total_pages || 1
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handle_filter_change = () => {
  orders_page.value = 1
  load_orders()
  load_filter_date_order_count()
}

const go_today = () => {
  filter_date.value = new Date().toISOString().split('T')[0]
  orders_page.value = 1
  load_orders()
  load_filter_date_order_count()
}

const go_this_month = () => {
  const now = new Date()
  const first_day = new Date(now.getFullYear(), now.getMonth(), 1)
  filter_date.value = first_day.toISOString().split('T')[0]
  orders_page.value = 1
  load_orders()
  load_filter_date_order_count()
}

const go_prev_day = () => {
  const date = new Date(filter_date.value)
  date.setDate(date.getDate() - 1)
  filter_date.value = date.toISOString().split('T')[0]
  orders_page.value = 1
  load_orders()
  load_filter_date_order_count()
}

const go_next_day = () => {
  const date = new Date(filter_date.value)
  date.setDate(date.getDate() + 1)
  filter_date.value = date.toISOString().split('T')[0]
  orders_page.value = 1
  load_orders()
  load_filter_date_order_count()
}

const load_filter_date_order_count = async () => {
  try {
    const params = new URLSearchParams({
      page: 1,
      page_size: 1000,
      date: filter_date.value
    })
    
    const response = await fetch(`/api/orders?${params.toString()}`, {
      headers: { 'Authorization': `Bearer ${get_token()}` }
    })
    const data = await response.json()
    filter_date_order_count.value = data.total || 0
  } catch (err) {
    console.error(err)
  }
}

const handle_do_export = async () => {
  exporting.value = true
  try {
    let url = '/api/orders/export'
    const params = new URLSearchParams()
    
    if (export_type.value === 'today') {
      const today = new Date().toISOString().split('T')[0]
      params.append('start_date', today)
      params.append('end_date', today)
    } else if (export_type.value === 'this_month') {
      const now = new Date()
      const first_day = new Date(now.getFullYear(), now.getMonth(), 1)
      const last_day = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      params.append('start_date', first_day.toISOString().split('T')[0])
      params.append('end_date', last_day.toISOString().split('T')[0])
    } else if (export_type.value === 'date_range' && export_date_range.value && export_date_range.value.length === 2) {
      params.append('start_date', export_date_range.value[0])
      params.append('end_date', export_date_range.value[1])
    }
    
    const query_string = params.toString()
    if (query_string) {
      url += '?' + query_string
    }
    
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${get_token()}` }
    })
    const blob = await response.blob()
    const download_url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = download_url
    
    let file_suffix = '全部'
    if (export_type.value === 'today') {
      file_suffix = new Date().toISOString().split('T')[0]
    } else if (export_type.value === 'this_month') {
      const now = new Date()
      file_suffix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    } else if (export_type.value === 'date_range' && export_date_range.value && export_date_range.value.length === 2) {
      file_suffix = `${export_date_range.value[0]}_${export_date_range.value[1]}`
    }
    
    a.download = `点餐记录_${file_suffix}_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(download_url)
    
    show_export_dialog.value = false
    ElMessage.success('导出成功')
  } catch (err) {
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

const handle_prev_page = () => {
  if (orders_page.value > 1) {
    orders_page.value--
    load_orders()
  }
}

const handle_next_page = () => {
  if (orders_page.value < orders_total_pages.value) {
    orders_page.value++
    load_orders()
  }
}

onMounted(() => {
  load_config()
  load_orders()
  load_filter_date_order_count()
})

onActivated(() => {
  load_config()
  load_orders()
  load_filter_date_order_count()
})
</script>

<style scoped>
.orders_page {
  padding: 20px 0;
}

.orders_page h2 {
  margin-bottom: 25px;
  color: #333;
}

.filter_area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.filter_area label {
  color: #666;
}

.today_stats {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f0f9ff;
  border-radius: 4px;
  border-left: 4px solid #1890ff;
}

.today_stats strong {
  color: #1890ff;
  font-size: 20px;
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

.amount_value {
  font-weight: 500;
}

.export_options {
  padding: 10px 0;
}

.export_options .el-radio-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.date_range_picker {
  margin-top: 15px;
  margin-left: 28px;
}
</style>
