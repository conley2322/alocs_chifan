<template>
  <div class="orders_section">
    <h2>点餐记录</h2>
    <div class="filter_area">
      <label>筛选日期：</label>
      <input v-model="filter_date" type="date" @change="handle_filter_change" />
      <button v-if="!is_today" class="today_btn" @click="go_today">今天</button>
      <button class="export_btn" @click="handle_export">导出Excel</button>
    </div>
    <div v-if="store.orders_loading" class="loading">加载中...</div>
    <table v-else class="orders_table">
      <thead>
        <tr>
          <th>日期</th>
          <th>姓名</th>
          <th>时间</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in store.orders" :key="order.id">
          <td>{{ order.order_date }}</td>
          <td>{{ order.user_name }}</td>
          <td>{{ order.created_at }}</td>
        </tr>
        <tr v-if="store.orders.length === 0">
          <td colspan="3" class="empty">暂无点餐记录</td>
        </tr>
      </tbody>
    </table>
    <div v-if="!store.orders_loading && store.orders.length > 0" class="pagination">
      <span>共 {{ store.orders_total }} 条记录</span>
      <button @click="handle_prev_page" :disabled="store.orders_page <= 1">上一页</button>
      <span>{{ store.orders_page }} / {{ store.orders_total_pages }}</span>
      <button @click="handle_next_page" :disabled="store.orders_page >= store.orders_total_pages">下一页</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { use_admin_store } from '../stores/admin'

const store = use_admin_store()

const filter_date = ref(new Date().toISOString().split('T')[0])

const is_today = computed(() => filter_date.value === new Date().toISOString().split('T')[0])

const handle_filter_change = () => {
  store.reset_page()
  store.load_orders(filter_date.value)
}

const go_today = () => {
  filter_date.value = new Date().toISOString().split('T')[0]
  store.reset_page()
  store.load_orders(filter_date.value)
}

const handle_export = () => {
  store.export_orders(filter_date.value)
}

const handle_prev_page = () => {
  store.prev_page(filter_date.value)
}

const handle_next_page = () => {
  store.next_page(filter_date.value)
}
</script>

<style scoped>
.orders_section {
  padding: 20px 0;
}

.orders_section h2 {
  margin-bottom: 25px;
  color: #333;
}

.filter_area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.filter_area label {
  color: #666;
}

.filter_area input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.today_btn {
  padding: 8px 16px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.today_btn:hover {
  background-color: #85ce61;
}

.export_btn {
  padding: 8px 16px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.export_btn:hover {
  background-color: #66b1ff;
}

.orders_table {
  width: 100%;
  border-collapse: collapse;
}

.orders_table th, .orders_table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.orders_table th {
  background-color: #f5f7fa;
  color: #666;
}

.empty {
  text-align: center;
  color: #999;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.pagination span {
  color: #666;
}

.pagination button {
  padding: 6px 12px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.pagination button:hover:not(:disabled) {
  background-color: #66b1ff;
}

.pagination button:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  color: #666;
  padding: 40px;
}
</style>