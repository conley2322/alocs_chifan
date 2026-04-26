<template>
  <div class="orders_page">
    <h2>点餐记录</h2>

    <!-- 日期筛选区域 -->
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
      <el-button type="primary" @click="show_export_dialog = true">导出Excel</el-button>
    </div>

    <!-- 当日统计 -->
    <div class="today_stats">
      <span>{{ display_date_label }}点餐人数：<strong>{{ filter_date_order_count }}</strong></span>
    </div>

    <!-- 订单表格 -->
    <el-skeleton v-if="loading" :rows="10" animated />
    <el-table
      v-else
      :data="orders"
      stripe
      style="width: 100%"
      :row_class_name="table_row_class"
      @row_click="handle_row_click"
    >
      <el-table-column prop="user_name" label="姓名" />
      <el-table-column prop="order_date" label="点餐日期" />
      <el-table-column prop="amount" label="金额">
        <template #default="{ row }">
          <span class="amount_value">¥{{ row.amount }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min_width="150" show_overflow_tooltip />
      <el-table-column label="订餐类型" width="120">
        <template #default="{ row }">
          <el-tag v-if="row.batch_id" type="success">批量点餐</el-tag>
          <el-tag v-else type="info">单天点餐</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="下单时间" />
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click.stop="handle_edit_order(row)">修改</el-button>
          <el-button type="danger" size="small" @click.stop="handle_delete_order(row)">删除</el-button>
          <el-button v-if="row.batch_id" type="warning" size="small" @click.stop="handle_cancel_batch(row)">取消批次</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无点餐记录" />
      </template>
    </el-table>

    <!-- 分页 -->
    <div v-if="!loading && orders.length > 0" class="pagination">
      <span>共 {{ orders_total }} 条记录</span>
      <el-button @click="handle_prev_page" :disabled="orders_page <= 1">上一页</el-button>
      <span>{{ orders_page }} / {{ orders_total_pages }}</span>
      <el-button @click="handle_next_page" :disabled="orders_page >= orders_total_pages">下一页</el-button>
    </div>

    <!-- 导出对话框 -->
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
            range_separator="至"
            start_placeholder="开始日期"
            end_placeholder="结束日期"
            value_format="YYYY-MM-DD"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="show_export_dialog = false">取消</el-button>
        <el-button type="primary" @click="handle_do_export" :loading="exporting">导出</el-button>
      </template>
    </el-dialog>

    <!-- 修改订单对话框 -->
    <el-dialog v-model="show_edit_dialog" title="修改订单" width="500px">
      <div class="edit_form">
        <el-form :model="edit_order" label_width="80px">
          <el-form-item label="用户姓名">
            <el-input v-model="edit_order.user_name" disabled />
          </el-form-item>
          <el-form-item label="点餐日期">
            <el-date-picker
              v-model="edit_order.order_date"
              type="date"
              placeholder="选择日期"
              value_format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item label="金额">
            <el-input-number v-model="edit_order.amount" :min="0" step="0.01" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="edit_order.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="show_edit_dialog = false">取消</el-button>
        <el-button type="primary" @click="handle_save_order" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog v-model="show_delete_dialog" title="删除订单" width="400px">
      <p>确定要删除 {{ delete_order.user_name }} 在 {{ delete_order.order_date }} 的点餐记录吗？</p>
      <template #footer>
        <el-button @click="show_delete_dialog = false">取消</el-button>
        <el-button type="danger" @click="handle_confirm_delete" :loading="deleting">删除</el-button>
      </template>
    </el-dialog>

    <!-- 取消批次确认对话框 -->
    <el-dialog v-model="show_cancel_batch_dialog" title="取消批次" width="400px">
      <p>确定要取消该批次（批次号：{{ cancel_batch_info.batch_id }}）的所有点餐记录吗？</p>
      <p class="cancel_batch_tip">将取消该批次下所有日期的点餐记录</p>
      <template #footer>
        <el-button @click="show_cancel_batch_dialog = false">取消</el-button>
        <el-button type="warning" @click="handle_confirm_cancel_batch" :loading="canceling_batch">确认取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { ElMessage } from 'element-plus'

/* ==================== 响应式数据 ==================== */

/** 订单列表 */
const orders = ref([])
/** 订单总数 */
const orders_total = ref(0)
/** 当前页码 */
const orders_page = ref(1)
/** 总页数 */
const orders_total_pages = ref(1)
/** 加载状态 */
const loading = ref(false)
/** 筛选日期 */
const filter_date = ref(new Date().toISOString().split('T')[0])
/** 系统配置 */
const config = ref({})
/** 筛选日期的订单人数 */
const filter_date_order_count = ref(0)
/** 当前选中的批次ID，用于高亮同批次行 */
const selected_batch_id = ref(null)

/* 导出相关 */
/** 导出对话框显示状态 */
const show_export_dialog = ref(false)
/** 导出类型 */
const export_type = ref('this_month')
/** 导出日期范围 */
const export_date_range = ref([])
/** 导出中状态 */
const exporting = ref(false)

/* 编辑相关 */
/** 编辑对话框显示状态 */
const show_edit_dialog = ref(false)
/** 编辑中的订单数据 */
const edit_order = ref({})
/** 保存中状态 */
const saving = ref(false)

/* 删除相关 */
/** 删除对话框显示状态 */
const show_delete_dialog = ref(false)
/** 待删除的订单数据 */
const delete_order = ref({})
/** 删除中状态 */
const deleting = ref(false)

/* 取消批次相关 */
/** 取消批次对话框显示状态 */
const show_cancel_batch_dialog = ref(false)
/** 取消批次信息 */
const cancel_batch_info = ref({})
/** 取消批次中状态 */
const canceling_batch = ref(false)

/* ==================== 计算属性 ==================== */

/** 是否为今天 */
const is_today = computed(function () {
  return filter_date.value === new Date().toISOString().split('T')[0]
})

/** 是否为当月 */
const is_this_month = computed(function () {
  if (!filter_date.value) return false
  const now = new Date()
  const filter = new Date(filter_date.value)
  return now.getFullYear() === filter.getFullYear() && now.getMonth() === filter.getMonth()
})

/** 日期显示标签 */
const display_date_label = computed(function () {
  if (!filter_date.value) return ''
  const today = new Date().toISOString().split('T')[0]
  if (filter_date.value === today) return '今天'
  const date = new Date(filter_date.value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return year + '/' + month + '/' + day
})

/* ==================== 工具函数 ==================== */

/** 获取管理员token */
function get_token() {
  return localStorage.getItem('admin_token')
}

/* ==================== 数据加载 ==================== */

/** 加载系统配置 */
async function load_config() {
  try {
    const response = await fetch('/api/config', {
      headers: { 'Authorization': 'Bearer ' + get_token() }
    })
    if (response.ok) {
      const data = await response.json()
      console.log('获取配置响应:', data)
      config.value = data
    }
  } catch (err) {
    console.error('获取配置错误:', err)
  }
}

/** 加载订单列表 */
async function load_orders() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: orders_page.value,
      page_size: 100
    })
    if (filter_date.value) {
      params.append('date', filter_date.value)
    }
    const response = await fetch('/api/orders?' + params.toString(), {
      headers: { 'Authorization': 'Bearer ' + get_token() }
    })
    const data = await response.json()
    console.log('获取订单列表响应:', data)
    orders.value = data.orders || []
    orders_total.value = data.total || 0
    orders_total_pages.value = data.total_pages || 1
  } catch (err) {
    console.error('获取订单列表错误:', err)
  } finally {
    loading.value = false
  }
}

/** 加载筛选日期的订单人数 */
async function load_filter_date_order_count() {
  try {
    const params = new URLSearchParams({
      page: 1,
      page_size: 1000,
      date: filter_date.value
    })
    const response = await fetch('/api/orders?' + params.toString(), {
      headers: { 'Authorization': 'Bearer ' + get_token() }
    })
    const data = await response.json()
    console.log('获取日期订单人数响应:', data)
    filter_date_order_count.value = data.total || 0
  } catch (err) {
    console.error('获取日期订单人数错误:', err)
  }
}

/* ==================== 日期筛选操作 ==================== */

/** 日期筛选变更 */
function handle_filter_change() {
  orders_page.value = 1
  selected_batch_id.value = null
  load_orders()
  load_filter_date_order_count()
}

/** 跳转到今天 */
function go_today() {
  filter_date.value = new Date().toISOString().split('T')[0]
  orders_page.value = 1
  selected_batch_id.value = null
  load_orders()
  load_filter_date_order_count()
}

/** 跳转到当月 */
function go_this_month() {
  const now = new Date()
  const first_day = new Date(now.getFullYear(), now.getMonth(), 1)
  filter_date.value = first_day.toISOString().split('T')[0]
  orders_page.value = 1
  selected_batch_id.value = null
  load_orders()
  load_filter_date_order_count()
}

/** 前一天 */
function go_prev_day() {
  const date = new Date(filter_date.value)
  date.setDate(date.getDate() - 1)
  filter_date.value = date.toISOString().split('T')[0]
  orders_page.value = 1
  selected_batch_id.value = null
  load_orders()
  load_filter_date_order_count()
}

/** 后一天 */
function go_next_day() {
  const date = new Date(filter_date.value)
  date.setDate(date.getDate() + 1)
  filter_date.value = date.toISOString().split('T')[0]
  orders_page.value = 1
  selected_batch_id.value = null
  load_orders()
  load_filter_date_order_count()
}

/* ==================== 表格相关 ==================== */

/** 表格行样式，高亮同批次订单 */
function table_row_class(ref_data) {
  const row = ref_data.row
  if (row.batch_id && row.batch_id === selected_batch_id.value) {
    return 'batch_highlight_row'
  }
  if (row.batch_id) {
    return 'batch_row'
  }
  return ''
}

/** 点击表格行，选中/取消选中批次 */
function handle_row_click(row) {
  if (row.batch_id) {
    if (selected_batch_id.value === row.batch_id) {
      selected_batch_id.value = null
    } else {
      selected_batch_id.value = row.batch_id
    }
  } else {
    selected_batch_id.value = null
  }
}

/* ==================== 分页操作 ==================== */

/** 上一页 */
function handle_prev_page() {
  if (orders_page.value > 1) {
    orders_page.value--
    load_orders()
  }
}

/** 下一页 */
function handle_next_page() {
  if (orders_page.value < orders_total_pages.value) {
    orders_page.value++
    load_orders()
  }
}

/* ==================== 导出操作 ==================== */

/** 执行导出 */
async function handle_do_export() {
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
      headers: { 'Authorization': 'Bearer ' + get_token() }
    })

    if (!response.ok) {
      if (response.status === 404 || response.status === 500) {
        const data = await response.json()
        ElMessage.error(data.error || '导出失败')
      } else {
        ElMessage.error('导出失败，请稍后重试')
      }
      return
    }

    const blob = await response.blob()
    const download_url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = download_url

    let file_suffix = '全部'
    if (export_type.value === 'today') {
      file_suffix = new Date().toISOString().split('T')[0]
    } else if (export_type.value === 'this_month') {
      const now = new Date()
      file_suffix = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
    } else if (export_type.value === 'date_range' && export_date_range.value && export_date_range.value.length === 2) {
      file_suffix = export_date_range.value[0] + '_' + export_date_range.value[1]
    }

    a.download = '点餐记录_' + file_suffix + '_' + new Date().toISOString().split('T')[0] + '.xlsx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(download_url)

    show_export_dialog.value = false
    ElMessage.success('导出成功')
  } catch (err) {
    console.error('导出错误:', err)
    ElMessage.error('导出失败')
  } finally {
    exporting.value = false
  }
}

/* ==================== 编辑订单 ==================== */

/** 打开编辑对话框 */
function handle_edit_order(row) {
  edit_order.value = { ...row }
  show_edit_dialog.value = true
}

/** 保存编辑 */
async function handle_save_order() {
  saving.value = true
  try {
    const response = await fetch('/api/orders/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + get_token()
      },
      body: JSON.stringify(edit_order.value)
    })
    const data = await response.json()
    console.log('修改订单响应:', data)
    if (response.ok) {
      ElMessage.success('修改成功')
      show_edit_dialog.value = false
      load_orders()
    } else {
      ElMessage.error(data.error || '修改失败')
    }
  } catch (err) {
    console.error('修改订单错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    saving.value = false
  }
}

/* ==================== 删除订单 ==================== */

/** 打开删除确认对话框 */
function handle_delete_order(row) {
  delete_order.value = { ...row }
  show_delete_dialog.value = true
}

/** 确认删除 */
async function handle_confirm_delete() {
  deleting.value = true
  try {
    const response = await fetch('/api/orders/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + get_token()
      },
      body: JSON.stringify({
        order_id: delete_order.value.id
      })
    })
    const data = await response.json()
    console.log('删除订单响应:', data)
    if (response.ok) {
      ElMessage.success('删除成功')
      show_delete_dialog.value = false
      load_orders()
      load_filter_date_order_count()
    } else {
      ElMessage.error(data.error || '删除失败')
    }
  } catch (err) {
    console.error('删除订单错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    deleting.value = false
  }
}

/* ==================== 取消批次 ==================== */

/** 打开取消批次确认对话框 */
function handle_cancel_batch(row) {
  /** 收集同批次所有订单的日期 */
  const batch_orders = orders.value.filter(function (item) {
    return item.batch_id === row.batch_id
  })
  const order_dates = batch_orders.map(function (item) {
    return item.order_date
  })
  cancel_batch_info.value = {
    batch_id: row.batch_id,
    user_id: row.user_id,
    order_dates: order_dates
  }
  show_cancel_batch_dialog.value = true
}

/** 确认取消批次 */
async function handle_confirm_cancel_batch() {
  canceling_batch.value = true
  try {
    const response = await fetch('/api/orders/cancel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + get_token()
      },
      body: JSON.stringify({
        user_id: cancel_batch_info.value.user_id,
        order_dates: cancel_batch_info.value.order_dates
      })
    })
    const data = await response.json()
    console.log('取消批次响应:', data)
    if (response.ok) {
      ElMessage.success('批次已取消')
      show_cancel_batch_dialog.value = false
      selected_batch_id.value = null
      load_orders()
      load_filter_date_order_count()
    } else {
      ElMessage.error(data.error || '取消批次失败')
    }
  } catch (err) {
    console.error('取消批次错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    canceling_batch.value = false
  }
}

/* ==================== 生命周期 ==================== */

onMounted(function () {
  load_config()
  load_orders()
  load_filter_date_order_count()
})

onActivated(function () {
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

/* 筛选区域 */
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

/* 统计区域 */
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

/* 分页 */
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

/* 金额 */
.amount_value {
  font-weight: 500;
}

/* 导出选项 */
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

/* 批次行基础样式 */
:deep(.batch_row) {
  background-color: #f6ffed !important;
}

/* 批次行高亮样式（选中同批次时） */
:deep(.batch_highlight_row) {
  background-color: #e6f7d9 !important;
}

/* 取消批次提示 */
.cancel_batch_tip {
  margin-top: 10px;
  color: #e6a23c;
  font-size: 13px;
}
</style>
