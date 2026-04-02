<template>
  <div class="trend_page">
    <h2>点餐趋势</h2>
    <div class="trend_controls">
      <el-select v-model="trend_user_id" @change="handle_user_change" placeholder="选择用户" clearable style="width: 200px">
        <el-option label="全部用户" value="" />
        <el-option v-for="user in store.users" :key="user.id" :label="user.name" :value="user.id" />
      </el-select>
      <el-radio-group v-model="trend_range" @change="handle_range_change">
        <el-radio-button value="week">一周</el-radio-button>
        <el-radio-button value="month">一月</el-radio-button>
        <el-radio-button value="custom">自定义</el-radio-button>
      </el-radio-group>
      <template v-if="trend_range === 'custom'">
        <el-date-picker
          v-model="trend_start_date"
          type="date"
          placeholder="开始日期"
          value-format="YYYY-MM-DD"
          @change="handle_custom_change"
        />
        <span class="date_separator">至</span>
        <el-date-picker
          v-model="trend_end_date"
          type="date"
          placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handle_custom_change"
        />
      </template>
    </div>
    <div ref="line_chart" class="chart_container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated, nextTick } from 'vue'
import * as echarts from 'echarts'
import { use_admin_store } from '../../../stores/admin'

const store = use_admin_store()

const line_chart = ref(null)
const trend_range = ref('week')
const trend_start_date = ref('')
const trend_end_date = ref('')
const trend_user_id = ref('')
let line_chart_instance = null

const get_token = () => localStorage.getItem('admin_token')

const load_trend_data = async () => {
  try {
    let dates = []
    const counts = []

    if (trend_range.value === 'custom') {
      if (!trend_start_date.value || !trend_end_date.value) {
        return
      }
      const start = new Date(trend_start_date.value)
      const end = new Date(trend_end_date.value)
      if (start > end) {
        return
      }
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dates.push(d.toISOString().split('T')[0])
      }
    } else {
      const days = trend_range.value === 'week' ? 7 : 30
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        dates.push(date.toISOString().split('T')[0])
      }
    }

    for (const date_str of dates) {
      let url = `/api/orders?date=${date_str}&page_size=1000`
      if (trend_user_id.value) {
        url += `&user_id=${trend_user_id.value}`
      }
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${get_token()}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        counts.push(data.total || 0)
      } else {
        counts.push(0)
      }
    }

    init_line_chart({ dates, counts })
  } catch (err) {
    console.error(err)
  }
}

const init_line_chart = (trend_data) => {
  nextTick(() => {
    if (!line_chart.value) return

    if (line_chart_instance) {
      line_chart_instance.dispose()
    }

    line_chart_instance = echarts.init(line_chart.value)

    const title_text = trend_range.value === 'week' ? '一周点餐趋势' : trend_range.value === 'month' ? '一月点餐趋势' : '点餐趋势'

    const option = {
      title: {
        text: title_text,
        left: 'center'
      },
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: trend_data.dates
      },
      yAxis: {
        type: 'value',
        name: '点餐人数'
      },
      series: [{
        data: trend_data.counts,
        type: 'line',
        smooth: true,
        areaStyle: {
          color: 'rgba(64, 158, 255, 0.2)'
        },
        lineStyle: {
          color: '#409eff'
        },
        itemStyle: {
          color: '#409eff'
        }
      }]
    }

    line_chart_instance.setOption(option)
  })
}

const handle_user_change = () => {
  load_trend_data()
}

const handle_range_change = () => {
  if (trend_range.value !== 'custom') {
    load_trend_data()
  }
}

const handle_custom_change = () => {
  if (trend_range.value === 'custom' && trend_start_date.value && trend_end_date.value) {
    load_trend_data()
  }
}

const load_data = async () => {
  await store.load_users()
  load_trend_data()
}

onMounted(() => {
  load_data()
})

onActivated(() => {
  load_data()
})
</script>

<style scoped>
.trend_page {
  padding: 20px 0;
}

.trend_page h2 {
  margin-bottom: 20px;
  color: #333;
}

.trend_controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.date_separator {
  color: #666;
}

.chart_container {
  width: 100%;
  height: 400px;
}
</style>
