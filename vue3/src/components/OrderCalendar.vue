<template>
  <div class="order_calendar">
    <div class="calendar_header">
      <h3>订餐日历</h3>
      <div class="calendar_nav">
        <el-button size="small" @click="go_prev_day">前一天</el-button>
        <el-button v-if="!is_today_visible" size="small" type="success" @click="go_today">今天</el-button>
        <el-button size="small" @click="go_next_day">后一天</el-button>
      </div>
      <div class="calendar_legend">
        <span class="legend_item">
          <span class="legend_dot ordered_dot"></span>
          已订餐
        </span>
        <span class="legend_item">
          <span class="legend_dot today_dot"></span>
          今天
        </span>
      </div>
    </div>
    <el-calendar v-model="current_date">
      <template #date-cell="{ data }">
        <el-tooltip
          v-if="is_ordered(data.day)"
          placement="top"
          :show-after="300"
          :hide-after="0"
          effect="light"
          raw-content
        >
          <template #content>
            <div class="order_tooltip_content">
              <div v-if="get_order_detail(data.day)?.order_type" class="tooltip_line">
                <span class="tooltip_label">点餐类型：</span>
                <span class="tooltip_value">{{ get_order_detail(data.day).order_type }}</span>
              </div>
              <div v-if="get_order_detail(data.day)?.created_at" class="tooltip_line">
                <span class="tooltip_label">点餐时间：</span>
                <span class="tooltip_value">{{ format_order_time(get_order_detail(data.day).created_at) }}</span>
              </div>
              <div v-if="get_order_detail(data.day)?.remark" class="tooltip_line">
                <span class="tooltip_label">备注：</span>
                <span class="tooltip_value">{{ get_order_detail(data.day).remark }}</span>
              </div>
              <div v-if="!get_order_detail(data.day)?.order_type && !get_order_detail(data.day)?.created_at && !get_order_detail(data.day)?.remark" class="tooltip_line">
                已订餐
              </div>
            </div>
          </template>
          <div class="calendar_cell" :class="get_cell_class(data.day)">
            <span class="cell_day">{{ get_day_number(data.day) }}</span>
            <div class="cell_ordered_info">
              <span class="cell_status ordered_status">已订餐</span>
              <el-button 
                v-if="is_future(data.day)"
                type="danger" 
                size="small" 
                link
                class="cell_cancel_btn"
                @click.stop="handle_cancel(data.day)"
              >
                取消
              </el-button>
            </div>
          </div>
        </el-tooltip>
        <div 
          v-else 
          class="calendar_cell" 
          :class="[get_cell_class(data.day), { 'cell_clickable': can_order(data.day) }]"
          @click="handle_click_order(data.day)"
        >
          <span class="cell_day">{{ get_day_number(data.day) }}</span>
          <span v-if="is_today(data.day)" class="cell_status today_status">今天</span>
          <span v-if="can_order(data.day)" class="cell_order_hint">点击点餐</span>
        </div>
      </template>
    </el-calendar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  user_id: {
    type: String,
    default: ''
  },
  order_dates: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['cancel_order', 'order_day'])

const current_date = ref(new Date())
const calendar_order_dates = ref([])
const calendar_order_details = ref({})

const today_str = new Date().toISOString().split('T')[0]

const is_today_visible = computed(() => {
  const calDate = current_date.value
  const today = new Date()
  return calDate.getFullYear() === today.getFullYear() && calDate.getMonth() === today.getMonth()
})

const go_prev_day = () => {
  const prev = new Date(current_date.value)
  prev.setDate(prev.getDate() - 1)
  current_date.value = prev
}

const go_next_day = () => {
  const next = new Date(current_date.value)
  next.setDate(next.getDate() + 1)
  current_date.value = next
}

const go_today = () => {
  current_date.value = new Date()
}

const is_ordered = (day) => {
  return calendar_order_dates.value.includes(day)
}

const is_today = (day) => {
  return day === today_str
}

const is_future = (day) => {
  return day > today_str
}

const can_order = (day) => {
  // 过去的日期不能点餐
  if (day < today_str) return false
  // 已经点过餐的不能点餐
  if (is_ordered(day)) return false
  return true
}

const handle_click_order = (day) => {
  if (!can_order(day)) return
  emit('order_day', day)
}

const get_cell_class = (day) => {
  const classes = []
  if (is_ordered(day)) classes.push('cell_ordered')
  if (is_today(day)) classes.push('cell_today')
  if (day < today_str) classes.push('cell_past')
  return classes.join(' ')
}

const get_day_number = (day) => {
  return day.split('-')[2]
}

const handle_cancel = (day) => {
  emit('cancel_order', day)
}

const get_order_detail = (day) => {
  return calendar_order_details.value[day] || null
}

const format_order_time = (created_at) => {
  if (!created_at) return ''
  const date = new Date(created_at)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

const load_calendar_data = async () => {
  if (!props.user_id) return
  
  try {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const start_date = `${year}-${String(month + 1).padStart(2, '0')}-01`
    const next_month_end = new Date(year, month + 2, 0)
    const end_date = `${next_month_end.getFullYear()}-${String(next_month_end.getMonth() + 1).padStart(2, '0')}-${String(next_month_end.getDate()).padStart(2, '0')}`
    
    const response = await fetch(`/api/orders/calendar?user_id=${props.user_id}&start_date=${start_date}&end_date=${end_date}`)
    if (response.ok) {
      const data = await response.json()
      console.log('日历数据:', data)
      calendar_order_dates.value = data.order_dates || []
      calendar_order_details.value = data.order_details || {}
    }
  } catch (err) {
    console.error('加载日历数据失败:', err)
  }
}

const refresh_calendar = () => {
  load_calendar_data()
}

watch(() => props.order_dates, (new_dates) => {
  if (new_dates && new_dates.length > 0) {
    calendar_order_dates.value = new_dates
  }
}, { immediate: true })

onMounted(() => {
  load_calendar_data()
})

defineExpose({
  refresh_calendar
})
</script>

<style scoped>
.order_calendar {
  text-align: left;
}

.calendar_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 10px;
}

.calendar_header h3 {
  color: #303133;
  font-size: 16px;
  margin: 0;
  font-weight: 500;
}

.calendar_nav {
  display: flex;
  gap: 8px;
}

.calendar_legend {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #606266;
}

.legend_item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend_dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.ordered_dot {
  background-color: #67c23a;
}

.today_dot {
  background-color: #409eff;
}

.calendar_cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  min-height: 50px;
}

.cell_day {
  font-size: 14px;
  color: #303133;
}

.cell_ordered_info {
  display: flex;
  align-items: center;
  gap: 2px;
}

.cell_status {
  font-size: 11px;
  margin-top: 2px;
}

.ordered_status {
  color: #67c23a;
  font-weight: 500;
  font-size: 10px;
}

.cell_cancel_btn {
  font-size: 10px !important;
  padding: 0 !important;
  height: auto !important;
}

.today_status {
  color: #409eff;
  font-size: 10px;
}

.cell_ordered .cell_day {
  color: #67c23a;
  font-weight: 600;
}

.cell_today .cell_day {
  color: #409eff;
  font-weight: 600;
}

.cell_past .cell_day {
  color: #c0c4cc;
}

.cell_past .cell_ordered_info {
  opacity: 0.6;
}

.cell_clickable {
  cursor: pointer;
  transition: all 0.2s;
}

.cell_clickable:hover {
  background-color: #f0f9ff;
  transform: scale(1.02);
}

.cell_order_hint {
  font-size: 10px;
  color: #409eff;
  margin-top: 2px;
  opacity: 0;
  transition: opacity 0.2s;
}

.cell_clickable:hover .cell_order_hint {
  opacity: 1;
}

/* 日历表头居中 */
.order_calendar :deep(.el-calendar-table thead th) {
  text-align: center;
}

/* 订单详情 tooltip 样式 */
.order_tooltip_content {
  padding: 8px 4px;
  min-width: 180px;
}

.tooltip_line {
  padding: 4px 0;
  font-size: 13px;
  line-height: 1.5;
}

.tooltip_label {
  color: #909399;
  margin-right: 4px;
}

.tooltip_value {
  color: #303133;
  font-weight: 500;
}
</style>