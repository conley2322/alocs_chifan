<template>
  <div class="config_page">
    <h2>系统配置</h2>
    <el-skeleton v-if="store.loading" :rows="5" animated />
    <el-form v-else :model="store.config" label-width="180px" class="config_form">
      <el-form-item label="点餐开始时间">
        <el-time-select
          v-model="store.config.order_start_time"
          start="00:00"
          step="00:30"
          end="23:59"
          placeholder="选择开始时间"
        />
      </el-form-item>
      <el-form-item label="点餐结束时间">
        <el-time-select
          v-model="store.config.order_end_time"
          start="00:00"
          step="00:30"
          end="23:59"
          placeholder="选择结束时间"
        />
      </el-form-item>
      <el-form-item label="入职年限阈值（年）">
        <el-input-number v-model="store.config.years_threshold" :min="0" :max="50" />
      </el-form-item>
      <el-form-item :label="`${store.config.years_threshold}年以下金额（元）`">
        <el-input-number v-model="store.config.amount_under_years" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item :label="`${store.config.years_threshold}年以上金额（元）`">
        <el-input-number v-model="store.config.amount_over_years" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handle_save">保存配置</el-button>
      </el-form-item>
      <el-alert
        v-if="store.config_msg"
        :title="store.config_msg"
        :type="store.config_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="config_alert"
      />
    </el-form>

    <div class="company_section">
      <h3>公司管理</h3>
      <p class="company_hint">添加公司后，用户管理处将出现对应选项</p>
      <div class="company_add">
        <el-input v-model="new_company_name" placeholder="输入公司名称" style="width: 200px" @keyup.enter="handle_add_company" />
        <el-button type="primary" @click="handle_add_company" :loading="adding_company">添加公司</el-button>
      </div>
      <el-table :data="store.companies" stripe style="width: 100%; margin-top: 15px" v-if="store.companies.length > 0">
        <el-table-column prop="name" label="公司名称" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handle_delete_company(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-alert
        v-if="company_msg"
        :title="company_msg"
        :type="company_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="company_alert"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { use_admin_store } from '../../../stores/admin'

const store = use_admin_store()

const new_company_name = ref('')
const adding_company = ref(false)
const company_msg = ref('')
const company_success = ref(false)

const handle_save = () => {
  store.save_config()
}

const handle_add_company = async () => {
  if (!new_company_name.value.trim()) {
    company_msg.value = '公司名称不能为空'
    company_success.value = false
    return
  }

  adding_company.value = true
  company_msg.value = ''
  try {
    const result = await store.add_company(new_company_name.value.trim())
    if (result.success) {
      company_msg.value = '添加公司成功'
      company_success.value = true
      new_company_name.value = ''
    } else {
      company_msg.value = result.error || '添加公司失败'
      company_success.value = false
    }
  } catch (err) {
    company_msg.value = '服务器错误'
    company_success.value = false
  } finally {
    adding_company.value = false
  }
}

const handle_delete_company = async (company) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除公司"${company.name}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const result = await store.delete_company(company.id)
    if (result.success) {
      ElMessage.success('删除公司成功')
    } else {
      ElMessage.error(result.error || '删除失败')
    }
  } catch (err) {
    if (err !== 'cancel') {
      ElMessage.error('服务器错误')
    }
  }
}

const load_data = () => {
  store.load_config()
  store.load_companies()
}

onMounted(() => {
  load_data()
})

onActivated(() => {
  load_data()
})
</script>

<style scoped>
.config_page {
  padding: 20px 0;
}

.config_page h2 {
  margin-bottom: 25px;
  color: #333;
}

.config_form {
  max-width: 600px;
}

.config_alert {
  margin-top: 15px;
}

.company_section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.company_section h3 {
  margin-bottom: 15px;
  color: #333;
}

.company_hint {
  color: #909399;
  font-size: 13px;
  margin-bottom: 15px;
}

.company_add {
  display: flex;
  gap: 10px;
  align-items: center;
}

.company_alert {
  margin-top: 15px;
}
</style>
