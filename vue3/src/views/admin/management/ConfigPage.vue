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
  </div>
</template>

<script setup>
import { onMounted, onActivated } from 'vue'
import { use_admin_store } from '../../../stores/admin'

const store = use_admin_store()

const handle_save = () => {
  store.save_config()
}

onMounted(() => {
  store.load_config()
})

onActivated(() => {
  store.load_config()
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
</style>
