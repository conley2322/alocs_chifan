<template>
  <div class="user_dashboard">
    <div class="header">
      <div class="logo_container">
        <img src="@/assets/logo.jpg" alt="Logo" class="logo" />
      </div>
      <h1>alocs点餐系统</h1> 
      <div class="header_actions">
        <button class="settings_btn" @click="handle_go_settings">设置</button>
        <button class="logout_btn" @click="handle_logout">退出</button>
      </div>
    </div>

    <div class="content">
      <div class="welcome_card">
        <h2>欢迎，{{ user_name }}！</h2>
        <div class="user_info">
          <p v-if="user_hire_date">入职时间：{{ user_hire_date }}</p>
          <p v-if="user_hire_date && config.years_threshold">
            <span v-if="is_threshold_reached">入职满{{ config.years_threshold }}年</span>
            <span v-else>距离入职{{ config.years_threshold }}年还有{{ days_to_threshold }}天</span>
          </p>
          <div v-if="user_hire_date && config.years_threshold" class="threshold_progress">
            <div class="progress_bar">
              <div 
                class="progress_fill" 
                :style="{ width: threshold_progress + '%' }"
                :class="{ 'completed': is_threshold_reached }"
              ></div>
            </div>
            <div class="progress_text">{{ Math.round(threshold_progress) }}%</div>
          </div>
        </div>
      </div>

      <div class="action_area">
        <div class="amount_card">
          <div class="amount_display">
            支付费用：<span class="amount_value">¥{{ user_amount }}</span>
          </div>
        </div>

        <div class="order_card">
          <div v-if="loading" class="loading">加载中...</div>
          <div v-else>
            <div class="remark_section">
              <div class="remark_label">备注信息</div>
              <textarea
                v-model="user_remark"
                class="remark_input"
                placeholder="请创建备注并保存"
                rows="3"
              />
              <button 
                class="save_remark_btn" 
                @click="handle_save_remark"
                :disabled="saving_remark"
              >
                {{ saving_remark ? '保存中...' : '保存备注' }}
              </button>
              <p v-if="remark_msg" :class="['msg', remark_success ? 'success' : 'error']">{{ remark_msg }}</p>
            </div>
            <div v-if="ordered" class="ordered_area">
              <div class="ordered_msg">
                <span class="success_icon">✓</span>
                今日已点餐
              </div>
              <button 
                class="cancel_order_btn" 
                @click="handle_cancel_order"
                :disabled="canceling"
              >
                {{ canceling ? '取消中...' : '取消点餐' }}
              </button>
            </div>
            <div v-else>
              <button 
                class="order_btn" 
                @click="handle_order"
                :disabled="ordering"
              >
                {{ ordering ? '点餐中...' : '点击点餐' }}
              </button>
              <p v-if="order_msg" :class="['msg', order_success ? 'success' : 'error']">{{ order_msg }}</p>
            </div>
          </div>
        </div>

        <div class="history_card">
          <button class="history_btn" @click="toggle_history">
            {{ show_history ? '隐藏点餐记录' : '查看历史点餐' }}
          </button>
          <div v-if="show_history" class="history_content">
            <div v-if="history_loading" class="loading">加载中...</div>
            <div v-else-if="order_history.length === 0" class="empty_history">
              暂无点餐记录
            </div>
            <table v-else class="history_table">
              <thead>
                <tr>
                  <th>日期</th> 
                  <th>金额</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in order_history" :key="order.id">
                  <td>{{ order.order_date }}</td> 
                  <td>¥{{ order.amount }}</td>
                  <td>{{ order.remark || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const user_name = ref('')
const user_hire_date = ref('')
const user_amount = ref(0)
const user_id = ref(localStorage.getItem('user_id'))
const user_remark = ref('')
const ordered = ref(false)
const loading = ref(true)
const ordering = ref(false)
const canceling = ref(false)
const saving_remark = ref(false)
const order_msg = ref('')
const order_success = ref(false)
const remark_msg = ref('')
const remark_success = ref(false)
const show_history = ref(false)
const order_history = ref([])
const history_loading = ref(false)
const config = ref({})

const days_to_threshold = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return 0
  
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  threshold_date.setFullYear(hire_date.getFullYear() + parseInt(config.value.years_threshold))
  
  const now = new Date()
  const diff_time = threshold_date - now
  const diff_days = Math.ceil(diff_time / (1000 * 60 * 60 * 24))
  
  return diff_days > 0 ? diff_days : 0
})

const is_threshold_reached = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return false
  
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  threshold_date.setFullYear(hire_date.getFullYear() + parseInt(config.value.years_threshold))
  
  const now = new Date()
  return now >= threshold_date
})

const threshold_progress = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return 0
  
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  const years_threshold = parseInt(config.value.years_threshold)
  threshold_date.setFullYear(hire_date.getFullYear() + years_threshold)
  
  const now = new Date()
  
  if (now >= threshold_date) return 100
  
  const total_days = (threshold_date - hire_date) / (1000 * 60 * 60 * 24)
  const current_days = (now - hire_date) / (1000 * 60 * 60 * 24)
  const progress = (current_days / total_days) * 100
  
  return Math.min(Math.max(progress, 0), 100)
})

const handle_logout = () => {
  localStorage.removeItem('user_id')
  router.push('/user/login')
}

const handle_go_settings = () => {
  router.push('/user/settings')
}

const load_user_info = async () => {
  try {
    const response = await fetch(`/api/auth/user/info?user_id=${user_id.value}`)
    if (response.ok) {
      const data = await response.json()
      user_name.value = data.name
      user_hire_date.value = data.hire_date
      user_remark.value = data.remark || ''
    } else {
      console.error('获取用户信息失败')
    }
  } catch (err) {
    console.error(err)
  }
}

const handle_save_remark = async () => {
  remark_msg.value = ''
  saving_remark.value = true
  try {
    const response = await fetch('/api/users/update_remark', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user_id: user_id.value,
        remark: user_remark.value
      })
    })
    const data = await response.json()
    if (response.ok) {
      remark_success.value = true
      remark_msg.value = data.message || '保存备注成功'
    } else {
      remark_success.value = false
      remark_msg.value = data.error || '保存备注失败'
    }
  } catch (err) {
    remark_success.value = false
    remark_msg.value = '服务器错误，请稍后再试'
  } finally {
    saving_remark.value = false
  }
}

const load_config = async () => {
  try {
    const response = await fetch('/api/config')
    if (response.ok) {
      config.value = await response.json()
    }
  } catch (err) {
    console.error(err)
  }
}

const load_user_amount = async () => {
  try {
    const response = await fetch(`/api/amount/calculate?user_id=${user_id.value}`)
    if (response.ok) {
      const data = await response.json()
      user_amount.value = data.amount
    } else {
      console.error('获取金额失败')
    }
  } catch (err) {
    console.error(err)
  }
}

const check_order_status = async () => {
  loading.value = true
  try {
    const response = await fetch(`/api/orders/status?user_id=${user_id.value}`)
    if (response.ok) {
      const data = await response.json()
      ordered.value = data.ordered
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const load_order_history = async () => {
  history_loading.value = true
  try {
    const response = await fetch(`/api/orders/user?user_id=${user_id.value}`)
    if (response.ok) {
      order_history.value = await response.json()
      console.log(  order_history.value);
      
    }
  } catch (err) {
    console.error(err)
  } finally {
    history_loading.value = false
  }
}

const handle_order = async () => {
  order_msg.value = ''
  ordering.value = true
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ user_id: user_id.value, remark: user_remark.value })
    })
    const data = await response.json()
    if (response.ok) {
      order_success.value = true
      order_msg.value = data.message || '点餐成功'
      ordered.value = true
      if (show_history.value) {
        load_order_history()
      }
    } else {
      order_success.value = false
      order_msg.value = data.error || '点餐失败'
    }
  } catch (err) {
    order_success.value = false
    order_msg.value = '服务器错误，请稍后再试'
  } finally {
    ordering.value = false
  }
}

const handle_cancel_order = async () => {
  order_msg.value = ''
  canceling.value = true
  try {
    const response = await fetch('/api/orders/cancel', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ user_id: user_id.value })
    })
    const data = await response.json()
    if (response.ok) {
      order_success.value = true
      order_msg.value = data.message || '取消成功'
      ordered.value = false
      if (show_history.value) {
        load_order_history()
      }
    } else {
      order_success.value = false
      order_msg.value = data.error || '取消失败'
    }
  } catch (err) {
    order_success.value = false
    order_msg.value = '服务器错误，请稍后再试'
  } finally {
    canceling.value = false
  }
}

const toggle_history = async () => {
  show_history.value = !show_history.value
  if (show_history.value && order_history.value.length === 0) {
    await load_order_history()
  }
}

onMounted(async () => {
  if (!user_id.value) {
    router.push('/user/login')
    return
  }
  await load_config()
  await load_user_info()
  await load_user_amount()
  await check_order_status()
})
</script>

<style scoped>
.user_dashboard {
  min-height: 100vh;
  background-color: #f0f2f5;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 40px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.logo_container {
  display: flex;
  align-items: center;
}

.logo {
  height: 40px;
  width: auto;
  margin-right: 20px;
}

.header h1 {
  color: #333;
  font-size: 24px;
  margin: 0;
}

.header_actions {
  display: flex;
  gap: 10px;
}

.settings_btn {
  padding: 8px 20px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.settings_btn:hover {
  background-color: #66b1ff;
}

.logout_btn {
  padding: 8px 20px;
  background-color: #909399;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.content {
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.welcome_card {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
  text-align: center;
}

.welcome_card h2 {
  color: #333;
  margin-bottom: 15px;
}

.user_info p {
  color: #666;
  font-size: 16px;
  margin: 5px 0;
}

.threshold_progress {
  margin-top: 20px;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
}

.progress_bar {
  width: 100%;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress_fill {
  height: 100%;
  background-color: #409eff;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress_fill.completed {
  background-color: #67c23a;
}

.progress_text {
  text-align: center;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.action_area {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.amount_card, .order_card {
  background-color: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.amount_display {
  font-size: 18px;
  color: #666;
}

.amount_value {
  font-size: 32px;
  color: #e6a23c;
  font-weight: bold;
}

.order_btn {
  padding: 20px 60px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 20px;
}

.order_btn:hover {
  background-color: #85ce61;
}

.order_btn:disabled {
  background-color: #b3e19d;
  cursor: not-allowed;
}

.remark_section {
  margin-bottom: 30px;
  padding-bottom: 30px;
  border-bottom: 1px solid #eee;
}

.remark_label {
  font-size: 16px;
  color: #333;
  margin-bottom: 10px;
  text-align: left;
  font-weight: 500;
}

.remark_input {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 10px;
  box-sizing: border-box;
}

.remark_input:focus {
  outline: none;
  border-color: #409eff;
}

.save_remark_btn {
  padding: 10px 30px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.save_remark_btn:hover {
  background-color: #66b1ff;
}

.save_remark_btn:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}

.ordered_area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.ordered_msg {
  font-size: 24px;
  color: #67c23a;
}

.cancel_order_btn {
  padding: 12px 40px;
  background-color: #f56c6c;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
}

.cancel_order_btn:hover {
  background-color: #f78989;
}

.cancel_order_btn:disabled {
  background-color: #fab6b6;
  cursor: not-allowed;
}

.success_icon {
  font-size: 32px;
  margin-right: 10px;
}

.loading {
  color: #666;
  padding: 20px;
}

.msg {
  margin-top: 20px;
  padding: 12px;
  border-radius: 4px;
  font-size: 16px;
}

.msg.success {
  background-color: #f0f9eb;
  color: #67c23a;
}

.msg.error {
  background-color: #fef0f0;
  color: #f56c6c;
}

.history_card {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-top: 20px;
}

.history_btn {
  padding: 10px 20px;
  background-color: #909399;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.history_btn:hover {
  background-color: #a6a9ab;
}

.history_content {
  margin-top: 20px;
}

.history_table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

.history_table th, .history_table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.history_table th {
  background-color: #f5f7fa;
  color: #666;
}

.empty_history {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>