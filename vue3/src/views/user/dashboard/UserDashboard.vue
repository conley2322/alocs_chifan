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
      <!-- 欢迎信息 + 金额 + 月度统计 左右布局 -->
      <div class="info_row">
        <div class="welcome_card">
          <h2>欢迎，{{ user_name }}！</h2>
          <div class="user_info">
            <div v-if="user_hire_date" class="hire_info_section">
              <div class="hire_date_line">
                <span class="info_label">入职时间</span>
                <span class="info_value">{{ user_hire_date }}</span>
              </div>
              <div v-if="user_hire_date && config.years_threshold" class="threshold_section">
                <div class="threshold_header">
                  <span v-if="is_threshold_reached" class="threshold_status completed">
                    已入职满 {{ config.years_threshold }} 年
                  </span>
                  <span v-else class="threshold_status">
                    距离入职满 {{ config.years_threshold }} 年还有 {{ days_to_threshold }} 天
                  </span>
                  <span class="threshold_percentage">{{ Math.round(threshold_progress) }}%</span>
                </div>
                <div class="progress_track">
                  <div 
                    class="progress_track_fill" 
                    :style="{ width: threshold_progress + '%' }"
                    :class="{ 'completed': is_threshold_reached }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="amount_card">
          <div class="amount_label">支付费用</div>
          <div class="amount_value">¥{{ user_amount }}</div>
        </div>
        <!-- 本月点餐统计 -->
        <div class="monthly_stats_card" v-if="monthly_stats">
          <div class="monthly_stats_header">
            <h3>本月点餐统计</h3>
            <span class="month_label">{{ current_month_display }}</span>
          </div>
          <div class="monthly_stats_content">
            <div class="stats_item">
              <div class="stats_value">{{ monthly_stats.total_orders }}</div>
              <div class="stats_label">本月已点餐次数</div>
            </div>
            <div class="stats_item">
              <div class="stats_value amount">¥{{ monthly_stats.total_amount.toFixed(2) }}</div>
              <div class="stats_label">本月累计金额</div>
            </div>
          </div>
        </div>
      </div>

      <div class="action_area">
        <div class="order_card">
          <div v-if="loading" class="loading">加载中...</div>
          <div v-else>
            <!-- 点餐模式选择 -->
            <div class="order_mode_section">
              <div class="order_mode_label">点餐模式</div>
              <el-radio-group v-model="order_mode" class="order_mode_group">
                <el-radio-button value="today">今日点餐</el-radio-button>
                <el-radio-button value="multi_day">连续多天点餐</el-radio-button>
              </el-radio-group>
            </div>

            <!-- 今日点餐模式 -->
            <div v-if="order_mode === 'today'">
              <div class="remark_section">
                <div class="remark_label">备注信息</div>
                <div class="remark_tags_wrapper">
                  <div class="remark_tags">
                    <el-popover
                      v-for="tag in remark_tags"
                      :key="tag.id"
                      trigger="contextmenu"
                      placement="bottom"
                      :width="120"
                      :show-after="500"
                    >
                      <template #reference>
                        <el-tag
                          :type="get_tag_type(tag)"
                          :effect="user_remark === tag.tag_name ? 'dark' : 'plain'"
                          class="remark_tag"
                          :class="{ 'selected': user_remark === tag.tag_name }"
                          @click="user_remark = user_remark === tag.tag_name ? '' : tag.tag_name"
                          @contextmenu.prevent="show_tag_menu(tag, $event)"
                        >
                          {{ tag.tag_name }}
                          <el-icon v-if="tag.created_by === user_id && tag.is_public" class="tag_public_icon">
                            <View />
                          </el-icon>
                        </el-tag>
                      </template>
                      <div v-if="tag.created_by === user_id" class="tag_context_menu">
                        <el-button link size="small" @click="toggle_tag_public(tag)">
                          {{ tag.is_public ? '设为私有' : '设为公开' }}
                        </el-button>
                        <el-button link size="small" type="danger" @click="delete_tag(tag)">
                          删除标签
                        </el-button>
                      </div>
                    </el-popover>
                    <el-popover trigger="click" placement="bottom" :width="200">
                      <template #reference>
                        <el-tag type="info" effect="plain" class="remark_tag add_tag_btn">
                          <el-icon><Plus /></el-icon>
                          添加标签
                        </el-tag>
                      </template>
                      <div class="add_tag_dialog">
                        <el-input v-model="new_tag_name" placeholder="输入标签名称" size="small" />
                        <el-checkbox v-model="new_tag_public" size="small" style="margin-top: 8px;">
                          公开（其他人可见）
                        </el-checkbox>
                        <el-button type="primary" size="small" style="width: 100%; margin-top: 8px;" @click="handle_add_tag">
                          确认添加
                        </el-button>
                      </div>
                    </el-popover>
                  </div>
                </div>
                <el-input
                  v-model="user_remark"
                  placeholder="点击标签选择或手动输入备注"
                  class="remark_input"
                />
              </div>
              <div v-if="ordered" class="ordered_area">
                <div class="ordered_msg">
                  <span class="success_icon">✓</span>
                  今日已点餐
                </div>
                <el-button type="danger" @click="handle_cancel_order" :loading="canceling">
                  取消点餐
                </el-button>
              </div>
              <div v-else class="order_btn_area">
                <el-button type="success" size="large" @click="handle_order_today" :loading="ordering" class="order_btn">
                  点击点餐
                </el-button>
              </div>
            </div>

            <!-- 连续多天点餐模式 -->
            <div v-if="order_mode === 'multi_day'">
              <div class="remark_section">
                <div class="remark_label">默认备注</div>
                <div class="remark_tags_wrapper">
                  <div class="remark_tags">
                    <el-popover
                      v-for="tag in remark_tags"
                      :key="tag.id"
                      trigger="contextmenu"
                      placement="bottom"
                      :width="120"
                      :show-after="500"
                    >
                      <template #reference>
                        <el-tag
                          :type="get_tag_type(tag)"
                          :effect="user_remark === tag.tag_name ? 'dark' : 'plain'"
                          class="remark_tag"
                          :class="{ 'selected': user_remark === tag.tag_name }"
                          @click="user_remark = user_remark === tag.tag_name ? '' : tag.tag_name"
                        >
                          {{ tag.tag_name }}
                          <el-icon v-if="tag.created_by === user_id && tag.is_public" class="tag_public_icon">
                            <View />
                          </el-icon>
                        </el-tag>
                      </template>
                      <div v-if="tag.created_by === user_id" class="tag_context_menu">
                        <el-button link size="small" @click="toggle_tag_public(tag)">
                          {{ tag.is_public ? '设为私有' : '设为公开' }}
                        </el-button>
                        <el-button link size="small" type="danger" @click="delete_tag(tag)">
                          删除标签
                        </el-button>
                      </div>
                    </el-popover>
                    <el-popover trigger="click" placement="bottom" :width="200">
                      <template #reference>
                        <el-tag type="info" effect="plain" class="remark_tag add_tag_btn">
                          <el-icon><Plus /></el-icon>
                          添加标签
                        </el-tag>
                      </template>
                      <div class="add_tag_dialog">
                        <el-input v-model="new_tag_name" placeholder="输入标签名称" size="small" />
                        <el-checkbox v-model="new_tag_public" size="small" style="margin-top: 8px;">
                          公开（其他人可见）
                        </el-checkbox>
                        <el-button type="primary" size="small" style="width: 100%; margin-top: 8px;" @click="handle_add_tag">
                          确认添加
                        </el-button>
                      </div>
                    </el-popover>
                  </div>
                </div>
                <el-input
                  v-model="user_remark"
                  placeholder="点击标签选择或手动输入备注（可在确认时单独修改每个日期的备注）"
                  class="remark_input"
                />
              </div>

              <el-tabs v-model="active_tab" class="order_tabs">
                <el-tab-pane label="按日期选择" name="date">
                  <div class="date_picker_area">
                    <el-date-picker
                      v-model="date_range"
                      type="daterange"
                      range-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      value-format="YYYY-MM-DD"
                      :disabled-date="disable_past_date"
                    />
                  </div>
                </el-tab-pane>
                <el-tab-pane label="按周几选择" name="weekday">
                  <div class="weekday_picker_area">
                    <div class="week_selector">
                      <el-radio-group v-model="week_choice" size="small">
                        <el-radio-button value="this_week">本周</el-radio-button>
                        <el-radio-button value="next_week">下周</el-radio-button>
                      </el-radio-group>
                    </div>
                    <div class="weekday_selector">
                      <el-checkbox-group v-model="selected_weekdays">
                        <el-checkbox-button
                          v-for="(day, index) in weekday_labels"
                          :key="index"
                          :value="weekday_values[index]"
                          :disabled="is_weekday_disabled(weekday_values[index])"
                        >
                          {{ day }}
                        </el-checkbox-button>
                      </el-checkbox-group>
                    </div>
                    <div class="weekday_preview" v-if="selected_weekdays.length > 0">
                      <span class="preview_label">将点餐 {{ computed_weekday_dates.length }} 天：</span>
                      <span class="preview_dates">{{ preview_weekday_dates }}</span>
                    </div>
                  </div>
                </el-tab-pane>
              </el-tabs>

              <div class="order_btn_area">
                <el-button type="success" size="large" @click="handle_order_multi" :loading="ordering" class="order_btn">
                  点击点餐
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 日历 -->
        <div class="calendar_card">
          <OrderCalendar 
          ref="calendar_ref"
          :user_id="user_id"
          :order_dates="future_order_dates"
          @cancel_order="handle_cancel_single_order"
          @order_day="handle_calendar_order"
        />
        </div>

        <!-- 历史记录 -->
        <div class="history_card">
          <el-button @click="toggle_history" class="history_toggle_btn">
            {{ show_history ? '隐藏点餐记录' : '查看历史点餐' }}
          </el-button>
          <div v-if="show_history" class="history_content">
            <div v-if="history_loading" class="loading">加载中...</div>
            <div v-else-if="order_history.length === 0" class="empty_history">
              暂无点餐记录
            </div>
            <el-table v-else :data="order_history" stripe size="small">
              <el-table-column prop="order_date" label="日期" width="120" />
              <el-table-column prop="amount" label="金额" width="80">
                <template #default="{ row }">
                  ¥{{ row.amount }}
                </template>
              </el-table-column>
              <el-table-column prop="remark" label="备注" min-width="100" show-overflow-tooltip />
              <el-table-column label="类型" width="70">
                <template #default="{ row }">
                  <el-tag v-if="row.batch_id" type="success" size="small">批量</el-tag>
                  <el-tag v-else type="info" size="small">单天</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="140">
                <template #default="{ row }">
                  <el-button 
                    v-if="is_future_date(row.order_date)"
                    type="primary" 
                    size="small" 
                    link
                    @click="handle_edit_remark(row)"
                  >
                    改备注
                  </el-button>
                  <el-button 
                    v-if="is_future_date(row.order_date)"
                    type="danger" 
                    size="small" 
                    link
                    @click="handle_cancel_single_order(row.order_date)"
                    :loading="canceling"
                  >
                    取消
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

    <!-- 多天点餐确认对话框 -->
    <OrderConfirmDialog
      v-model:visible="show_confirm_dialog"
      :order_dates="confirm_order_dates"
      :amount="user_amount"
      :default_remark="user_remark"
      @confirm="handle_confirm_order"
    />

    <!-- 修改备注对话框 -->
    <OrderEditDialog
      v-model:visible="show_edit_dialog"
      :order="editing_order"
      @confirm="handle_save_edit_remark"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Plus } from '@element-plus/icons-vue'
import OrderCalendar from '../../../components/OrderCalendar.vue'
import OrderConfirmDialog from '../../../components/OrderConfirmDialog.vue'
import OrderEditDialog from '../../../components/OrderEditDialog.vue'

const get_token = () => localStorage.getItem('admin_token') || localStorage.getItem('user_token') || ''

const router = useRouter()
const calendar_ref = ref(null)
const user_name = ref('')
const user_hire_date = ref('')
const user_amount = ref(0)
const user_id = ref(localStorage.getItem('user_id'))
const user_remark = ref('')
const ordered = ref(false)
const loading = ref(true)
const ordering = ref(false)
const canceling = ref(false)
const config = ref({})
const future_order_dates = ref([])

/* 备注标签 */
const remark_tags = ref([])
const new_tag_name = ref('')
const new_tag_public = ref(false)

const load_remark_tags = async () => {
  try {
    const response = await fetch(`/api/tags?user_id=${user_id.value}`)
    if (response.ok) {
      remark_tags.value = await response.json()
    }
  } catch (err) {
    console.error('加载标签失败:', err)
  }
}

const get_tag_type = (tag) => {
  if (tag.created_by === 'admin') return 'primary'
  if (tag.created_by === user_id.value) return 'success'
  return 'warning'
}

const handle_add_tag = async () => {
  if (!new_tag_name.value || new_tag_name.value.trim() === '') {
    ElMessage.warning('请输入标签名称')
    return
  }
  
  try {
    const response = await fetch('/api/tags/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user_id.value,
        tag_name: new_tag_name.value.trim(),
        is_public: new_tag_public.value ? 1 : 0
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success('添加成功')
      new_tag_name.value = ''
      new_tag_public.value = false
      await load_remark_tags()
    } else {
      ElMessage.error(data.error || '添加失败')
    }
  } catch (err) {
    console.error('添加标签错误:', err)
    ElMessage.error('服务器错误')
  }
}

const toggle_tag_public = async (tag) => {
  try {
    const response = await fetch('/api/tags/update_public', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user_id.value,
        tag_id: tag.id,
        is_public: tag.is_public ? 0 : 1
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success(data.message)
      await load_remark_tags()
    } else {
      ElMessage.error(data.error || '操作失败')
    }
  } catch (err) {
    console.error('更新标签错误:', err)
    ElMessage.error('服务器错误')
  }
}

const delete_tag = async (tag) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除标签「${tag.tag_name}」吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
  } catch {
    return
  }
  
  try {
    const response = await fetch('/api/tags/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user_id.value,
        tag_id: tag.id
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success(data.message)
      await load_remark_tags()
    } else {
      ElMessage.error(data.error || '删除失败')
    }
  } catch (err) {
    console.error('删除标签错误:', err)
    ElMessage.error('服务器错误')
  }
}

/* 月度统计 */
const monthly_stats = ref(null)

const today_str = new Date().toISOString().split('T')[0]

/* 点餐模式 */
const order_mode = ref('today')

/* 日期选择 */
const active_tab = ref('date')
const date_range = ref([])

/* 周几选择 */
const week_choice = ref('next_week')
const selected_weekdays = ref([1, 2, 3, 4, 5])
const weekday_labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const weekday_values = [1, 2, 3, 4, 5, 6, 0]

/* 确认对话框 */
const show_confirm_dialog = ref(false)
const confirm_order_dates = ref([])

/* 监听周选择切换，自动移除已过去的日期 */
watch(week_choice, (new_choice) => {
  if (new_choice === 'this_week') {
    const now = new Date()
    const today_weekday = now.getDay()
    const today_num = today_weekday === 0 ? 7 : today_weekday
    
    // 过滤掉已过去的日期
    selected_weekdays.value = selected_weekdays.value.filter(weekday => {
      const weekday_num = weekday === 0 ? 7 : weekday
      return weekday_num >= today_num
    })
  }
})

/* 修改备注对话框 */
const show_edit_dialog = ref(false)
const editing_order = ref({})

/* 历史记录 */
const show_history = ref(false)
const order_history = ref([])
const history_loading = ref(false)

const disable_past_date = (time) => {
  return time.getTime() < new Date(new Date().setHours(0, 0, 0, 0)).getTime()
}

const is_future_date = (date_str) => {
  return date_str > today_str
}

/* 判断周几是否已过去（仅对本周有效） */
function is_weekday_disabled(weekday) {
  if (week_choice.value !== 'this_week') return false
  
  const now = new Date()
  const today_weekday = now.getDay()
  
  // 将周日(0)转换为7，方便比较：周一=1, 周二=2, ..., 周六=6, 周日=7
  const today_num = today_weekday === 0 ? 7 : today_weekday
  const weekday_num = Number(weekday) === 0 ? 7 : Number(weekday)
  
  return weekday_num < today_num
}

/* 计算本周/下周的起止日期 */
function get_week_range(week_type) {
  const now = new Date()
  const day_of_week = now.getDay()
  const monday_offset = day_of_week === 0 ? -6 : 1 - day_of_week
  
  let monday
  if (week_type === 'this_week') {
    monday = new Date(now)
    monday.setDate(now.getDate() + monday_offset)
  } else {
    monday = new Date(now)
    monday.setDate(now.getDate() + monday_offset + 7)
  }
  
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  
  return { monday, sunday }
}

/* 计算按周几选择的日期列表 */
const computed_weekday_dates = computed(() => {
  console.log('selected_weekdays:', selected_weekdays.value, 'week_choice:', week_choice.value)
  if (selected_weekdays.value.length === 0) return []
  
  const { monday, sunday } = get_week_range(week_choice.value)
  const dates = []
  
  let current = new Date(monday)
  while (current <= sunday) {
    const day_of_week = current.getDay()
    const is_selected = selected_weekdays.value.some(w => Number(w) === day_of_week)
    if (is_selected) {
      const date_str = current.toISOString().split('T')[0]
      if (date_str >= today_str) {
        dates.push(date_str)
      }
    }
    current.setDate(current.getDate() + 1)
  }
  
  console.log('computed_weekday_dates:', dates)
  return dates
})

const preview_weekday_dates = computed(() => {
  const dates = computed_weekday_dates.value
  if (dates.length === 0) return ''
  if (dates.length > 5) {
    return `${dates.slice(0, 5).join(', ')} 等${dates.length}天`
  }
  return dates.join(', ')
})

const current_month_display = computed(() => {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月`
})

const load_monthly_stats = async () => {
  try {
    const ym = new Date().toISOString().slice(0, 7)
    const response = await fetch(`/api/orders/monthly_stats?user_id=${user_id.value}&year_month=${ym}`)
    const data = await response.json()
    if (data.total_orders !== undefined) {
      monthly_stats.value = data
    }
  } catch (err) {
    console.error('获取月度统计错误:', err)
  }
}

/* 生成按日期选择的日期列表 */
function generate_date_range_dates() {
  console.log('date_range:', date_range.value)
  if (!date_range.value || !Array.isArray(date_range.value) || date_range.value.length !== 2) {
    console.log('date_range 格式不正确')
    return []
  }
  
  if (!date_range.value[0] || !date_range.value[1]) {
    console.log('date_range 值为空')
    return []
  }
  
  const dates = []
  const start = new Date(date_range.value[0])
  const end = new Date(date_range.value[1])
  
  console.log('start:', start, 'end:', end)
  
  let current = new Date(start)
  while (current <= end) {
    const date_str = current.toISOString().split('T')[0]
    if (date_str >= today_str) {
      dates.push(date_str)
    }
    current.setDate(current.getDate() + 1)
  }
  
  console.log('生成的日期列表:', dates)
  return dates
}

/* 生成多天点餐的日期列表 */
function generate_multi_day_dates() {
  if (active_tab.value === 'date') {
    return generate_date_range_dates()
  } else {
    return computed_weekday_dates.value
  }
}

const days_to_threshold = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return 0
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  threshold_date.setFullYear(hire_date.getFullYear() + parseInt(config.value.years_threshold))
  const diff_time = threshold_date - new Date()
  const diff_days = Math.ceil(diff_time / (1000 * 60 * 60 * 24))
  return diff_days > 0 ? diff_days : 0
})

const is_threshold_reached = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return false
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  threshold_date.setFullYear(hire_date.getFullYear() + parseInt(config.value.years_threshold))
  return new Date() >= threshold_date
})

const threshold_progress = computed(() => {
  if (!user_hire_date.value || !config.value.years_threshold) return 0
  const hire_date = new Date(user_hire_date.value)
  const threshold_date = new Date(hire_date)
  const years_threshold = parseInt(config.value.years_threshold)
  threshold_date.setFullYear(hire_date.getFullYear() + years_threshold)
  if (new Date() >= threshold_date) return 100
  const total_days = (threshold_date - hire_date) / (1000 * 60 * 60 * 24)
  const current_days = (new Date() - hire_date) / (1000 * 60 * 60 * 24)
  return Math.min(Math.max((current_days / total_days) * 100, 0), 100)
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
      console.log('用户信息:', data)
      user_name.value = data.name
      user_hire_date.value = data.hire_date
      user_remark.value = data.remark || ''
    }
  } catch (err) {
    console.error(err)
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
      console.log('订餐状态:', data)
      ordered.value = data.ordered
      future_order_dates.value = data.order_dates || []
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
      console.log('历史订单:', order_history.value)
    }
  } catch (err) {
    console.error(err)
  } finally {
    history_loading.value = false
  }
}

/* 今日点餐 */
const handle_order_today = async () => {
  ordering.value = true
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: user_id.value, 
        remark: user_remark.value
      })
    })
    const data = await response.json()
    console.log('点餐响应:', data)
    if (response.ok) {
      ElMessage.success('点餐成功')
      ordered.value = true
      check_order_status()
      if (calendar_ref.value) calendar_ref.value.refresh_calendar()
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '点餐失败')
    }
  } catch (err) {
    console.error('点餐错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    ordering.value = false
  }
}

/* 多天点餐 - 打开确认对话框 */
const handle_order_multi = () => {
  console.log('点击点餐按钮, active_tab:', active_tab.value)
  const dates = generate_multi_day_dates()
  console.log('生成的日期:', dates)
  if (dates.length === 0) {
    ElMessage.warning('请选择点餐日期')
    return
  }
  confirm_order_dates.value = dates
  show_confirm_dialog.value = true
}

/* 确认多天点餐 */
const handle_confirm_order = async (order_items) => {
  show_confirm_dialog.value = false
  ordering.value = true
  try {
    const order_dates = order_items.map(item => item.date)
    const first_remark = order_items.length > 0 ? order_items[0].remark : user_remark.value
    
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: user_id.value, 
        remark: first_remark,
        order_dates: order_dates
      })
    })
    const data = await response.json()
    console.log('批量点餐响应:', data)
    if (response.ok) {
      ElMessage.success(`点餐成功，共${data.success_count}天`)
      check_order_status()
      if (calendar_ref.value) calendar_ref.value.refresh_calendar()
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '点餐失败')
    }
  } catch (err) {
    console.error('批量点餐错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    ordering.value = false
  }
}

/* 取消今日点餐 */
const handle_cancel_order = async () => {
  try {
    await ElMessageBox.confirm('确定要取消今日点餐吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }
  
  canceling.value = true
  try {
    const response = await fetch('/api/orders/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user_id.value })
    })
    const data = await response.json()
    console.log('取消订单响应:', data)
    if (response.ok) {
      ElMessage.success('取消成功')
      ordered.value = false
      check_order_status()
      if (calendar_ref.value) calendar_ref.value.refresh_calendar()
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '取消失败')
    }
  } catch (err) {
    console.error('取消订单错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    canceling.value = false
  }
}

/* 取消单个日期的订单 */
const handle_cancel_single_order = async (order_date) => {
  canceling.value = true
  try {
    const response = await fetch('/api/orders/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: user_id.value,
        order_dates: [order_date]
      })
    })
    const data = await response.json()
    console.log('取消订单响应:', data)
    if (response.ok) {
      ElMessage.success(`已取消 ${order_date} 的点餐`)
      check_order_status()
      if (calendar_ref.value) calendar_ref.value.refresh_calendar()
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '取消失败')
    }
  } catch (err) {
    console.error('取消订单错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    canceling.value = false
  }
}

/* 点击日历格子点餐 */
const handle_calendar_order = async (order_date) => {
  // 如果备注为空，询问用户是否使用默认备注
  let final_remark = user_remark.value
  if (!final_remark || final_remark.trim() === '') {
    try {
      await ElMessageBox.confirm(
        '备注为空，是否使用"正常"作为默认备注？',
        '确认备注',
        {
          confirmButtonText: '使用默认备注',
          cancelButtonText: '取消点餐',
          type: 'warning'
        }
      )
      final_remark = '正常'
    } catch {
      return
    }
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要点餐 ${order_date} 吗？备注：${final_remark}`,
      '确认点餐',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
  } catch {
    return
  }
  
  ordering.value = true
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: user_id.value,
        remark: final_remark,
        order_dates: [order_date]
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success(`${order_date} 点餐成功`)
      check_order_status()
      if (calendar_ref.value) calendar_ref.value.refresh_calendar()
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '点餐失败')
    }
  } catch (err) {
    console.error('点餐错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  } finally {
    ordering.value = false
  }
}

/* 修改备注 */
const handle_edit_remark = (order) => {
  editing_order.value = { ...order }
  show_edit_dialog.value = true
}

const handle_save_edit_remark = async (updated_order) => {
  show_edit_dialog.value = false
  try {
    const response = await fetch('/api/orders/user_update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: updated_order.id,
        user_id: user_id.value,
        remark: updated_order.remark
      })
    })
    const data = await response.json()
    console.log('修改备注响应:', data)
    if (response.ok) {
      ElMessage.success('备注修改成功')
      if (show_history.value) load_order_history()
    } else {
      ElMessage.error(data.error || '修改失败')
    }
  } catch (err) {
    console.error('修改备注错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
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
  await load_monthly_stats()
  await load_remark_tags()
})
</script>

<style scoped>
.user_dashboard {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background-color: #ffffff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.logo_container {
  display: flex;
  align-items: center;
}

.logo {
  height: 40px;
  width: auto;
  margin-right: 16px;
}

.header h1 {
  color: #303133;
  font-size: 22px;
  margin: 0;
}

.header_actions {
  display: flex;
  gap: 10px;
}

.settings_btn {
  padding: 8px 18px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.settings_btn:hover {
  background-color: #66b1ff;
}

.logout_btn {
  padding: 8px 18px;
  background-color: #909399;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.content {
  padding: 24px;
  max-width: 900px;
  margin: 0 auto;
}

/* 欢迎信息 + 金额 左右布局 */
.info_row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.welcome_card {
  flex: 1;
  background-color: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.welcome_card h2 {
  color: #303133;
  margin-bottom: 12px;
  font-size: 20px;
}

.user_info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hire_info_section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hire_date_line {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.info_label {
  font-size: 13px;
  color: #909399;
}

.info_value {
  font-size: 15px;
  color: #303133;
  font-weight: 500;
}

.threshold_section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.threshold_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.threshold_status {
  font-size: 13px;
  color: #606266;
}

.threshold_status.completed {
  color: #67c23a;
  font-weight: 500;
}

.threshold_percentage {
  font-size: 13px;
  color: #909399;
  font-weight: 500;
}

.progress_track {
  width: 100%;
  height: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
}

.progress_track_fill {
  height: 100%;
  background: linear-gradient(90deg, #409eff 0%, #79bbff 100%);
  border-radius: 4px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress_track_fill.completed {
  background: linear-gradient(90deg, #67c23a 0%, #95d475 100%);
}

.amount_card {
  width: 160px;
  background-color: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.monthly_stats_card {
  background-color: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  min-width: 240px;
}

.amount_label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.amount_value {
  font-size: 28px;
  color: #e6a23c;
  font-weight: bold;
}

.action_area {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.order_card, .calendar_card, .history_card {
  background-color: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.monthly_stats_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.monthly_stats_header h3 {
  margin: 0;
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.month_label {
  color: #909399;
  font-size: 13px;
}

.monthly_stats_content {
  display: flex;
  gap: 20px;
}

.stats_item {
  flex: 1;
  text-align: center;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 6px;
}

.stats_value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stats_value.amount {
  color: #f56c6c;
}

.stats_label {
  font-size: 13px;
  color: #909399;
}

/* 点餐模式 */
.order_mode_section {
  margin-bottom: 20px;
}

.order_mode_label {
  font-size: 15px;
  color: #303133;
  margin-bottom: 10px;
  font-weight: 500;
}

.order_mode_group {
  width: 100%;
}

.order_mode_group .el-radio-button {
  flex: 1;
}

/* 备注 */
.remark_section {
  margin-bottom: 20px;
}

.remark_label {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
  font-weight: 500;
}

.remark_tags_wrapper {
  width: 100%;
}

.remark_tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.remark_tag {
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.remark_tag:hover {
  transform: scale(1.05);
}

.remark_tag.selected {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.3);
}

.tag_public_icon {
  margin-left: 4px;
  font-size: 12px;
}

.add_tag_btn {
  border-style: dashed;
}

.add_tag_dialog {
  display: flex;
  flex-direction: column;
}

.tag_context_menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.remark_input {
  width: 100%;
}

/* 已点餐 */
.ordered_area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px 0;
}

.ordered_msg {
  font-size: 20px;
  color: #67c23a;
}

.success_icon {
  font-size: 24px;
  margin-right: 6px;
}

/* 点餐按钮 */
.order_btn_area {
  text-align: center;
  padding: 10px 0;
}

.order_btn {
  padding: 12px 48px;
  font-size: 16px;
}

/* Tab */
.order_tabs {
  margin-bottom: 16px;
}

.date_picker_area {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.weekday_picker_area {
  padding: 12px 0;
}

.week_selector {
  margin-bottom: 12px;
}

.weekday_selector {
  margin-bottom: 12px;
}

.weekday_preview {
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 6px;
  font-size: 13px;
  color: #606266;
}

.preview_label {
  font-weight: 500;
  color: #303133;
}

.preview_dates {
  word-break: break-all;
}

/* 历史记录 */
.history_toggle_btn {
  width: 100%;
}

.history_content {
  margin-top: 16px;
}

.loading {
  color: #909399;
  padding: 20px;
  text-align: center;
}

.empty_history {
  text-align: center;
  color: #909399;
  padding: 20px;
}
</style>