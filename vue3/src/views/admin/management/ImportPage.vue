<template>
  <div class="import_page">
    <div class="section_header">
      <h2>用户管理</h2>
      <div class="action_buttons">
        <el-button size="small" @click="store.download_template()">下载模板</el-button>
        <el-button size="small" @click="show_import_form = !show_import_form">
          {{ show_import_form ? '收起' : '批量导入' }}
        </el-button>
        <el-button type="success" size="small" @click="show_add_form = !show_add_form">
          {{ show_add_form ? '收起' : '添加用户' }}
        </el-button>
      </div>
    </div>

    <el-card v-if="show_import_form" class="form_card">
      <div class="upload_area">
        <el-upload
          ref="upload_ref"
          :auto-upload="false"
          :limit="1"
          accept=".xlsx,.xls"
          :on-change="handle_file_change"
          :on-remove="handle_file_remove"
        >
          <template #trigger>
            <el-button type="primary">选择文件</el-button>
          </template>
          <template #tip>
            <div class="el-upload__tip">请选择Excel文件，包含"名称"和"入职时间"列</div>
          </template>
        </el-upload>
      </div>
      <el-radio-group v-model="import_mode" class="import_mode">
        <el-radio value="new">新增模式（追加现有用户）</el-radio>
        <el-radio value="cover">覆盖模式（清空后重新导入）</el-radio>
      </el-radio-group>
      <el-button type="primary" @click="handle_import" :disabled="!selected_file" :loading="importing">
        开始导入
      </el-button>
      <el-alert
        v-if="import_msg"
        :title="import_msg"
        :type="import_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="form_alert"
      />
    </el-card>

    <el-card v-if="show_add_form" class="form_card">
      <el-form :inline="true" :model="manual_user" class="add_form">
        <el-form-item label="姓名">
          <el-input v-model="manual_user.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="入职时间">
          <el-date-picker
            v-model="manual_user.hire_date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="公司">
          <el-select v-model="manual_user.company" placeholder="请选择公司">
            <el-option v-for="c in store.companies" :key="c.id" :label="c.name" :value="c.name" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="success" @click="handle_add_user" :loading="adding_user">添加</el-button>
        </el-form-item>
      </el-form>
      <el-alert
        v-if="add_msg"
        :title="add_msg"
        :type="add_success ? 'success' : 'error'"
        show-icon
        :closable="false"
        class="form_alert"
      />
    </el-card>

    <div class="users_list_section">
      <div class="list_header">
        <div v-if="selected_users.length > 0" class="batch_actions">
          <span>已选择 {{ selected_users.length }} 项</span>
          <el-button type="danger" size="small" @click="handle_batch_delete">批量删除</el-button>
        </div>
      </div>
      <el-skeleton v-if="store.loading" :rows="10" animated />
      <el-table v-else :data="store.users" stripe style="width: 100%" @selection-change="handle_selection_change">
        <el-table-column type="selection" width="55" :selectable="() => true" />
        <el-table-column prop="name" label="姓名" min-width="120">
          <template #default="{ row }">
            <el-input v-if="editing_id === row.id" v-model="editing_user.name" size="small" />
            <span v-else>{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="hire_date" label="入职时间" width="160">
          <template #default="{ row }">
            <el-date-picker
              v-if="editing_id === row.id"
              v-model="editing_user.hire_date"
              type="date"
              size="small"
              value-format="YYYY-MM-DD"
            />
            <span v-else>{{ row.hire_date }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="company" label="公司" width="120">
          <template #default="{ row }">
            <el-select v-if="editing_id === row.id" v-model="editing_user.company" size="small">
              <el-option v-for="c in store.companies" :key="c.id" :label="c.name" :value="c.name" />
            </el-select>
            <el-tag v-else :type="row.company === '开普乐' ? 'warning' : 'success'">
              {{ row.company || '上泓' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额">
          <template #default="{ row }">
            ¥{{ store.calculate_amount(row.hire_date, store.config) }}
          </template>
        </el-table-column>
        <el-table-column label="绑定信息" min-width="150">
          <template #default="{ row }">
            <div v-if="row.bind_device">
              <div>{{ row.bind_type === 'ip' ? 'IP绑定' : '指纹绑定' }}</div>
              <div class="bind_value">
                {{ row.bind_type === 'ip' ? row.ip_address : row.browser_fingerprint }}
              </div>
            </div>
            <span v-else class="bind_status unbound">未绑定</span>
          </template>
        </el-table-column>
        <el-table-column label="设备绑定" width="100">
          <template #default="{ row }">
            <span :class="['bind_status', row.bind_device ? 'bound' : 'unbound']">
              {{ row.bind_device ? '已绑定' : '未绑定' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320">
          <template #default="{ row }">
            <template v-if="editing_id === row.id">
              <el-button type="success" size="small" @click="handle_save_edit">保存</el-button>
              <el-button size="small" @click="cancel_edit">取消</el-button>
            </template>
            <template v-else>
              <el-button type="primary" size="small" @click="start_edit(row)">修改</el-button>
              <el-button type="danger" size="small" @click="handle_delete_single(row)">删除</el-button>
              <el-button v-if="row.bind_device" type="warning" size="small" @click="handle_unbind(row)">解除绑定</el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!store.loading && store.users_total > 0" class="pagination">
        <div class="page_size_select">
          <label>每页显示：</label>
          <el-select v-model="store.users_page_size" @change="handle_page_size_change" size="small">
            <el-option :value="5" label="5条" />
            <el-option :value="10" label="10条" />
            <el-option :value="20" label="20条" />
            <el-option :value="50" label="50条" />
          </el-select>
        </div>
        <span>共 {{ store.users_total }} 条记录</span>
        <el-button @click="handle_prev_page" :disabled="store.users_page <= 1" size="small">上一页</el-button>
        <div class="page_buttons" v-if="store.users_total_pages > 1">
          <el-button
            v-for="page in pageButtons"
            :key="page"
            @click="handle_page_click(page)"
            :type="page === store.users_page ? 'primary' : 'default'"
            size="small"
          >
            {{ page }}
          </el-button>
        </div>
        <el-button @click="handle_next_page" :disabled="store.users_page >= store.users_total_pages" size="small">下一页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { use_admin_store } from '../../../stores/admin'
import { update_user_binding } from '../../../services/api'

const store = use_admin_store()

const selected_file = ref(null)
const importing = ref(false)
const import_msg = ref('')
const import_success = ref(false)
const import_mode = ref('new')

const show_import_form = ref(false)
const show_add_form = ref(false)
const manual_user = ref({ name: '', hire_date: '', company: '上泓' })
const adding_user = ref(false)
const add_msg = ref('')
const add_success = ref(false)

const selected_users = ref([])
const editing_user = ref({ id: null, name: '', hire_date: '', company: '上泓' })
const editing_id = ref(null)

const pageButtons = computed(() => {
  const pages = []
  const total = store.users_total_pages
  const current = store.users_page
  
  if (total <= 5) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    pages.push(1)
    
    if (current > 3) {
      pages.push('...')
    }
    
    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    
    if (current < total - 2) {
      pages.push('...')
    }
    
    pages.push(total)
  }
  
  return pages
})

const handle_page_click = (page) => {
  if (typeof page === 'number' && page !== store.users_page) {
    store.users_page = page
    store.load_users()
  }
}

const handle_file_change = (upload_file) => {
  selected_file.value = upload_file.raw
  import_msg.value = ''
}

const handle_file_remove = () => {
  selected_file.value = null
}

const handle_import = async () => {
  if (!selected_file.value) return
  importing.value = true
  import_msg.value = ''
  try {
    const result = await store.import_users(selected_file.value, import_mode.value)
    if (result.success_count !== undefined) {
      import_success.value = true
      import_msg.value = `导入成功：${result.success_count}条，失败：${result.error_count}条`
      selected_file.value = null
    } else {
      import_success.value = false
      import_msg.value = result.error || '导入失败'
    }
  } catch (err) {
    import_success.value = false
    import_msg.value = '服务器错误'
  } finally {
    importing.value = false
  }
}

const handle_add_user = async () => {
  if (!manual_user.value.name || !manual_user.value.hire_date) {
    add_msg.value = '请填写姓名和入职时间'
    add_success.value = false
    return
  }

  adding_user.value = true
  add_msg.value = ''
  try {
    const result = await store.add_user(manual_user.value.name, manual_user.value.hire_date, manual_user.value.company || '上泓')
    if (result.success) {
      add_success.value = true
      add_msg.value = '添加用户成功'
      manual_user.value = { name: '', hire_date: '', company: '上泓' }
    } else {
      add_success.value = false
      add_msg.value = result.error || '添加用户失败'
    }
  } catch (err) {
    add_success.value = false
    add_msg.value = '服务器错误'
  } finally {
    adding_user.value = false
  }
}

const handle_selection_change = (selection) => {
  selected_users.value = selection.map(item => item.id)
}

const handle_batch_delete = async () => {
  if (selected_users.value.length === 0) return
  
  try {
    const result = await store.delete_users(selected_users.value)
    if (result.success) {
      selected_users.value = []
    } else {
      ElMessage.error(result.error || '删除失败')
    }
  } catch (err) {
    ElMessage.error('服务器错误')
  }
}

const start_edit = (user) => {
  editing_id.value = user.id
  editing_user.value = { ...user }
}

const handle_save_edit = async () => {
  if (!editing_user.value || !editing_id.value) return
  try {
    const result = await store.update_user(editing_id.value, editing_user.value.name, editing_user.value.hire_date, editing_user.value.company)
    if (result.success) {
      editing_id.value = null
      editing_user.value = { id: null, name: '', hire_date: '', company: '上泓' }
    } else {
      ElMessage.error(result.error || '更新失败')
    }
  } catch (err) {
    ElMessage.error('服务器错误')
  }
}

const cancel_edit = () => {
  editing_id.value = null
  editing_user.value = { id: null, name: '', hire_date: '', company: '上泓' }
}

const handle_unbind = async (user) => {
  try {
    const result = await update_user_binding(user.id, null, null, false)
    if (result.message) {
      ElMessage.success('解除绑定成功')
      await store.load_users()
    } else {
      ElMessage.error(result.error || '解除绑定失败')
    }
  } catch (err) {
    ElMessage.error('服务器错误')
  }
}

const handle_delete_single = async (user) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户"${user.name}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const result = await store.delete_users([user.id])
    if (result.success) {
      ElMessage.success('删除成功')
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
  store.load_users()
  store.load_config()
  store.load_companies()
}

const handle_page_size_change = () => {
  store.users_page = 1
  store.load_users()
}

const handle_prev_page = () => {
  if (store.users_page > 1) {
    store.users_page--
    store.load_users()
  }
}

const handle_next_page = () => {
  if (store.users_page < store.users_total_pages) {
    store.users_page++
    store.load_users()
  }
}

onMounted(() => {
  load_data()
})

onActivated(() => {
  load_data()
})
</script>

<style scoped>
.import_page {
  padding: 20px 0;
}

.bind_status {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.bind_status.bound {
  background-color: #f0f9eb;
  color: #67c23a;
}

.bind_status.unbound {
  background-color: #f4f4f5;
  color: #909399;
}

.bind_value {
  font-size: 12px;
  color: #666;
  word-break: break-all;
}

.section_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section_header h2 {
  margin-bottom: 0;
  color: #333;
}

.action_buttons {
  display: flex;
  gap: 10px;
}

.form_card {
  margin-bottom: 20px;
}

.upload_area {
  margin-bottom: 20px;
}

.import_mode {
  display: block;
  margin: 15px 0;
}

.form_alert {
  margin-top: 15px;
}

.add_form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
}

.list_header {
  margin-bottom: 15px;
}

.batch_actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.batch_actions span {
  color: #666;
}

.users_list_section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  flex-wrap: wrap;
}

.pagination span {
  color: #666;
}

.page_size_select {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page_size_select label {
  color: #666;
  font-size: 14px;
  white-space: nowrap;
}

.page_size_select .el-select {
  width: 100px;
}

.page_buttons {
  display: flex;
  gap: 5px;
}

.page_buttons .el-button {
  min-width: 32px;
  padding: 0 8px;
}
</style>
