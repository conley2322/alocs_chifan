<template>
  <div class="statistics_section">
    <h2>数据统计</h2>
    <div class="chart_controls">
      <select v-model="stats_user_id" @change="handle_user_change" class="user_select">
        <option value="">全部用户</option>
        <option v-for="user in store.users" :key="user.id" :value="user.id">{{ user.name }}</option>
      </select>
      <div class="chart_tabs">
        <button :class="{ active: chart_type === 'pie' }" @click="chart_type = 'pie'">饼图</button>
        <button :class="{ active: chart_type === 'bar' }" @click="chart_type = 'bar'">柱状图</button>
      </div>
    </div>
    <div ref="pie_chart" class="chart_container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { use_admin_store } from '../stores/admin'

const store = use_admin_store()

const pie_chart = ref(null)
const chart_type = ref('pie')
const stats_user_id = ref('')
let pie_chart_instance = null

const init_pie_chart = (users_data) => {
  nextTick(() => {
    if (!pie_chart.value) return

    if (pie_chart_instance) {
      pie_chart_instance.dispose()
    }

    pie_chart_instance = echarts.init(pie_chart.value)

    const under_years = store.config.years_threshold
    const under_count = users_data.filter(u => u.amount === store.config.amount_under_years).length
    const over_count = users_data.filter(u => u.amount === store.config.amount_over_years).length

    let option
    if (chart_type.value === 'bar') {
      option = {
        title: {
          text: '用户金额分布',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: [`${under_years}年以下(¥${store.config.amount_under_years})`, `${under_years}年以上(¥${store.config.amount_over_years})`]
        },
        yAxis: {
          type: 'value',
          name: '人数'
        },
        series: [{
          type: 'bar',
          data: [
            { value: under_count, itemStyle: { color: '#67c23a' } },
            { value: over_count, itemStyle: { color: '#409eff' } }
          ],
          label: { show: true, position: 'top' }
        }]
      }
    } else {
      option = {
        title: {
          text: '用户金额分布',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}人 ({d}%)'
        },
        legend: {
          bottom: 10,
          left: 'center'
        },
        series: [{
          type: 'pie',
          radius: '50%',
          data: [
            { value: under_count, name: `${under_years}年以下(¥${store.config.amount_under_years})`, itemStyle: { color: '#67c23a' } },
            { value: over_count, name: `${under_years}年以上(¥${store.config.amount_over_years})`, itemStyle: { color: '#409eff' } }
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      }
    }

    pie_chart_instance.setOption(option)
  })
}

const load_user_stats = () => {
  if (stats_user_id.value) {
    const selected_user = store.users.find(u => u.id === parseInt(stats_user_id.value))
    if (selected_user) {
      init_pie_chart([selected_user])
    }
  } else {
    init_pie_chart(store.users)
  }
}

const handle_user_change = () => {
  load_user_stats()
}

watch(chart_type, () => {
  load_user_stats()
})

onMounted(() => {
  if (store.users.length === 0) {
    store.load_users().then(() => {
      load_user_stats()
    })
  } else {
    load_user_stats()
  }
})
</script>

<style scoped>
.statistics_section {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.statistics_section h2 {
  margin-bottom: 20px;
  color: #333;
}

.chart_controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.user_select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  min-width: 150px;
}

.chart_tabs {
  display: flex;
  gap: 10px;
}

.chart_tabs button {
  padding: 8px 20px;
  background-color: #f5f7fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.chart_tabs button.active {
  background-color: #409eff;
  color: white;
  border-color: #409eff;
}

.chart_container {
  width: 100%;
  height: 400px;
}
</style>