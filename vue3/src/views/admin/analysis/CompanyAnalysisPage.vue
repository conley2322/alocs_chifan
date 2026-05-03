<template>
  <div class="company_analysis_page">
    <h2>公司点餐分析</h2>

    <div class="filter_area">
      <label>统计日期：</label>
      <el-date-picker
        v-model="analysis_date"
        type="date"
        placeholder="选择日期"
        value-format="YYYY-MM-DD"
        @change="load_analysis"
      />
      <el-button v-if="!is_today" type="success" @click="go_today">今天</el-button>
      <el-button type="primary" @click="load_analysis" :loading="loading">刷新</el-button>
    </div>

    <el-skeleton v-if="loading" :rows="5" animated />

    <template v-else-if="analysis_data && analysis_data.companies && analysis_data.companies.length > 0">
      <div class="summary_cards">
        <div class="summary_card total">
          <div class="card_label">总人数</div>
          <div class="card_value">{{ total_stats.total }}</div>
        </div>
        <div class="summary_card ordered">
          <div class="card_label">已点餐</div>
          <div class="card_value">{{ total_stats.ordered }}</div>
        </div>
        <div class="summary_card unpaid">
          <div class="card_label">未点餐</div>
          <div class="card_value">{{ total_stats.unpaid }}</div>
        </div>
      </div>

      <div class="company_cards">
        <el-card v-for="company in analysis_data.companies" :key="company.name" class="company_card">
          <template #header>
            <div class="company_header">
              <span class="company_name">{{ company.name }}</span>
              <el-tag :type="company.unpaid === 0 ? 'success' : 'danger'" size="small">
                {{ company.unpaid === 0 ? '全部已点餐' : `${company.unpaid}人未点餐` }}
              </el-tag>
            </div>
          </template>

          <div class="company_stats">
            <div class="stat_row">
              <span>总人数：</span>
              <strong>{{ company.total }}</strong>
            </div>
            <div class="stat_row">
              <span>已点餐：</span>
              <strong class="ordered_count">{{ company.ordered }}</strong>
            </div>
            <div class="stat_row">
              <span>未点餐：</span>
              <strong class="unpaid_count">{{ company.unpaid }}</strong>
            </div>
          </div>

          <el-progress
            :percentage="company.total > 0 ? Math.round((company.ordered / company.total) * 100) : 0"
            :stroke-width="12"
            :color="company.unpaid === 0 ? '#67c23a' : '#409eff'"
            style="margin-top: 15px"
          />

          <div v-if="company.unpaid_users && company.unpaid_users.length > 0" class="unpaid_section">
            <div class="unpaid_title">未点餐人员（悬停快捷补餐）：</div>
            <div class="unpaid_tags">
              <el-tooltip
                v-for="user in company.unpaid_users"
                :key="user.id"
                placement="top"
                :show-after="200"
              >
                <template #content>
                  <div class="quick_order_tooltip">
                    <div class="tooltip_date_info">补餐日期：{{ analysis_date }}</div>
                    <el-button type="warning" size="small" @click="handle_quick_order(user)">快捷补餐</el-button>
                  </div>
                </template>
                <el-tag type="danger" effect="plain" class="unpaid_tag">
                  {{ user.name }}
                </el-tag>
              </el-tooltip>
            </div>
          </div>
        </el-card>
      </div>
    </template>

    <el-empty v-else description="暂无公司数据，请先在系统配置中添加公司" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { ElMessage } from 'element-plus'
import { get_company_analysis, admin_create_order } from '../../../services/api'

const analysis_date = ref(new Date().toISOString().split('T')[0])
const analysis_data = ref(null)
const loading = ref(false)

const is_today = computed(() => {
  return analysis_date.value === new Date().toISOString().split('T')[0]
})

const total_stats = computed(() => {
  if (!analysis_data.value || !analysis_data.value.companies) {
    return { total: 0, ordered: 0, unpaid: 0 }
  }
  return analysis_data.value.companies.reduce((acc, company) => ({
    total: acc.total + company.total,
    ordered: acc.ordered + company.ordered,
    unpaid: acc.unpaid + company.unpaid
  }), { total: 0, ordered: 0, unpaid: 0 })
})

async function load_analysis() {
  loading.value = true
  try {
    const data = await get_company_analysis(analysis_date.value)
    analysis_data.value = data
  } catch (err) {
    console.error('获取公司分析数据错误:', err)
  } finally {
    loading.value = false
  }
}

function go_today() {
  analysis_date.value = new Date().toISOString().split('T')[0]
  load_analysis()
}

async function handle_quick_order(user) {
  try {
    const data = await admin_create_order(user.id, [analysis_date.value], '从公司分析页面快捷补餐')
    if (data.message) {
      ElMessage.success(`已为 ${user.name} 补餐成功`)
      load_analysis()
    } else {
      ElMessage.error(data.error || '补餐失败')
    }
  } catch (err) {
    console.error('快捷补餐错误:', err)
    ElMessage.error('服务器错误，请稍后再试')
  }
}

onMounted(() => {
  load_analysis()
})

onActivated(() => {
  load_analysis()
})
</script>

<style scoped>
.company_analysis_page {
  padding: 20px 0;
}

.company_analysis_page h2 {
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

.summary_cards {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.summary_card {
  flex: 1;
  min-width: 150px;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
}

.summary_card.total {
  background-color: #ecf5ff;
  border-left: 4px solid #409eff;
}

.summary_card.ordered {
  background-color: #f0f9eb;
  border-left: 4px solid #67c23a;
}

.summary_card.unpaid {
  background-color: #fef0f0;
  border-left: 4px solid #f56c6c;
}

.card_label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.card_value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.company_cards {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.company_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.company_name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.company_stats {
  display: flex;
  gap: 30px;
  margin-bottom: 10px;
}

.stat_row {
  font-size: 14px;
  color: #666;
}

.stat_row strong {
  font-size: 18px;
  color: #333;
}

.ordered_count {
  color: #67c23a !important;
}

.unpaid_count {
  color: #f56c6c !important;
}

.unpaid_section {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px dashed #eee;
}

.unpaid_title {
  font-size: 14px;
  color: #f56c6c;
  margin-bottom: 10px;
  font-weight: 500;
}

.unpaid_tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.unpaid_tag {
  font-size: 13px;
  cursor: pointer;
}

.unpaid_tag:hover {
  transform: scale(1.05);
  transition: transform 0.15s ease;
}

.quick_order_tooltip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
}

.tooltip_date_info {
  font-size: 12px;
  color: #909399;
}
</style>
