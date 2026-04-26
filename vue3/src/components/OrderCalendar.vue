<template>
  <div class="order_calendar">
    <div class="calendar_header">
      <h3>订餐日历</h3>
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
        <div class="calendar_cell" :class="get_cell_class(data.day)">
          <span class="cell_day">{{ get_day_number(data.day) }}</span>
          <div v-if="is_ordered(data.day)" class="cell_ordered_info">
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
          <span v-else-if="is_today(data.day)" class="cell_status today_status">今天</span>
        </div>
      </template>
    </el-calendar>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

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

const emit = defineEmits(['cancel_order'])

const current_date = ref(new Date())
const calendar_order_dates = ref([])

const today_str = new Date().toISOString().split('T')[0]

const is_ordered = (day) => {
  return calendar_order_dates.value.includes(day)
}

const is_today = (day) => {
  return day === today_str
}

const is_future = (day) => {
  return day > today_str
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
}

.calendar_header h3 {
  color: #303133;
  font-size: 16px;
  margin: 0;
  font-weight: 500;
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
</style>