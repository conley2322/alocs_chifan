<template>
  <el-dialog 
    v-model="dialog_visible"
    title="确认点餐" 
    width="560px"
  >
    <div class="confirm_content">
      <div class="confirm_summary">
        <span>共 <strong>{{ order_dates.length }}</strong> 天</span>
        <span>每日金额：<strong>¥{{ amount }}</strong></span>
        <span>合计：<strong>¥{{ total_amount }}</strong></span>
      </div>
      <div class="confirm_list">
        <div v-for="(date, index) in order_dates" :key="date" class="confirm_item">
          <span class="confirm_date">{{ format_date(date) }}</span>
          <el-input
            v-model="order_items[index].remark"
            placeholder="备注"
            size="small"
            class="confirm_remark_input"
          />
        </div>
      </div>
    </div>
    <template #footer>
      <el-button @click="handle_cancel">取消</el-button>
      <el-button type="primary" @click="handle_confirm" :loading="loading">确认点餐</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  order_dates: {
    type: Array,
    default: () => []
  },
  amount: {
    type: Number,
    default: 0
  },
  default_remark: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:visible', 'confirm'])

const loading = ref(false)
const order_items = ref([])

const dialog_visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const total_amount = computed(() => {
  return (props.amount * props.order_dates.length).toFixed(2)
})

const weekday_names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function format_date(date_str) {
  const date = new Date(date_str)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = weekday_names[date.getDay()]
  return `${month}月${day}日 ${weekday}`
}

watch(() => props.visible, (new_val) => {
  console.log('OrderConfirmDialog visible changed:', new_val)
  if (new_val) {
    order_items.value = props.order_dates.map(date => ({
      date: date,
      remark: props.default_remark || ''
    }))
    console.log('order_items:', order_items.value)
  }
})

function handle_cancel() {
  emit('update:visible', false)
}

function handle_confirm() {
  loading.value = true
  emit('confirm', order_items.value)
  loading.value = false
}
</script>

<style scoped>
.confirm_content {
  max-height: 400px;
  overflow-y: auto;
}

.confirm_summary {
  display: flex;
  gap: 20px;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-radius: 6px;
  margin-bottom: 16px;
  font-size: 14px;
  color: #606266;
}

.confirm_summary strong {
  color: #303133;
}

.confirm_list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.confirm_item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.confirm_date {
  min-width: 120px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.confirm_remark_input {
  flex: 1;
}
</style>