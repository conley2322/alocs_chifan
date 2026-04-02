<template>
  <div class="config_section">
    <h2>系统配置</h2>
    <div v-if="store.loading" class="loading">加载中...</div>
    <div v-else class="config_form">
      <div class="form_group">
        <label>点餐开始时间</label>
        <input v-model="store.config.order_start_time" type="time" />
      </div>
      <div class="form_group">
        <label>点餐结束时间</label>
        <input v-model="store.config.order_end_time" type="time" />
      </div>
      <div class="form_group">
        <label>入职年限阈值（年）</label>
        <input v-model.number="store.config.years_threshold" type="number" min="0" />
      </div>
      <div class="form_group">
        <label>{{ store.config.years_threshold }}年以下金额（元）</label>
        <input v-model.number="store.config.amount_under_years" type="number" min="0" />
      </div>
      <div class="form_group">
        <label>{{ store.config.years_threshold }}年以上金额（元）</label>
        <input v-model.number="store.config.amount_over_years" type="number" min="0" />
      </div>
      <button class="save_btn" @click="handle_save">保存配置</button>
      <p v-if="store.config_msg" :class="['msg', store.config_success ? 'success' : 'error']">
        {{ store.config_msg }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { use_admin_store } from '../stores/admin'

const store = use_admin_store()

const handle_save = () => {
  store.save_config()
}
</script>

<style scoped>
.config_section {
  padding: 20px 0;
}

.config_section h2 {
  margin-bottom: 25px;
  color: #333;
}

.config_form {
  max-width: 500px;
}

.form_group {
  margin-bottom: 20px;
}

.form_group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
}

.form_group input {
  width: 100%;
  max-width: 300px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.save_btn {
  padding: 10px 24px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.save_btn:hover {
  background-color: #66b1ff;
}

.loading {
  text-align: center;
  color: #666;
  padding: 40px;
}

.msg {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
}

.msg.success {
  background-color: #f0f9eb;
  color: #67c23a;
}

.msg.error {
  background-color: #fef0f0;
  color: #f56c6c;
}
</style>