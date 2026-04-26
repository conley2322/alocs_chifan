<template>
  <div class="import_section">
    <div class="section_header">
      <h2>用户管理</h2>
      <div class="action_buttons">
        <button class="action_btn small" @click="store.download_template()">下载模板</button>
        <button class="action_btn small" @click="show_import_form = !show_import_form">
          {{ show_import_form ? '收起' : '批量导入' }}
        </button>
        <button class="action_btn small primary" @click="show_add_form = !show_add_form">
          {{ show_add_form ? '收起' : '添加用户' }}
        </button>
      </div>
    </div>

    <div v-if="show_import_form" class="form_panel">
      <div class="upload_area">
        <input type="file" ref="file_input" accept=".xlsx,.xls" @change="handle_file_change" />
        <p>请选择Excel文件，包含"名称"和"入职时间"列</p>
      </div>
      <div class="import_mode">
        <label>
          <input type="radio" v-model="import_mode" value="new" />
          新增模式（追加现有用户）
        </label>
        <label>
          <input type="radio" v-model="import_mode" value="cover" />
          覆盖模式（清空后重新导入）
        </label>
      </div>
      <button class="import_btn" @click="handle_import" :disabled="!selected_file || importing">
        {{ importing ? '导入中...' : '开始导入' }}
      </button>
      <p v-if="import_msg" :class="['msg', import_success ? 'success' : 'error']">{{ import_msg }}</p>
    </div>

    <div v-if="show_add_form" class="form_panel">
      <div class="form_row">
        <div class="form_group">
          <label>姓名</label>
          <input v-model="manual_user.name" type="text" placeholder="请输入姓名" />
        </div>
        <div class="form_group">
          <label>入职时间</label>
          <input v-model="manual_user.hire_date" type="date" />
        </div>
        <button class="add_btn" @click="handle_add_user" :disabled="adding_user">
          {{ adding_user ? '添加中...' : '添加' }}
        </button>
      </div>
      <p v-if="add_msg" :class="['msg', add_success ? 'success' : 'error']">{{ add_msg }}</p>
    </div>

    <div class="users_list_section">
      <div class="list_header">
        <div v-if="selected_users.length > 0" class="batch_actions">
          <span>已选择 {{ selected_users.length }} 项</span>
          <button class="delete_btn" @click="handle_batch_delete">批量删除</button>
        </div>
      </div>
      <div v-if="store.loading" class="loading">加载中...</div>
      <table v-else class="users_table">
        <thead>
          <tr>
            <th><input type="checkbox" @change="toggle_select_all" :checked="is_all_selected" /></th>
            <th>ID</th>
            <th>姓名</th>
            <th>入职时间</th>
            <th>金额</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in store.users" :key="user.id">
            <td><input type="checkbox" :value="user.id" v-model="selected_users" /></td>
            <td>{{ user.id }}</td>
            <td>
              <input v-if="editing_id === user.id" v-model="editing_user.name" type="text" class="edit_input" />
              <span v-else>{{ user.name }}</span>
            </td>
            <td>
              <input v-if="editing_id === user.id" v-model="editing_user.hire_date" type="date" class="edit_input" />
              <span v-else>{{ user.hire_date }}</span>
            </td>
            <td>¥{{ user.amount }}</td>
            <td>
              <template v-if="editing_id === user.id">
                <button class="save_btn" @click="handle_save_edit">保存</button>
                <button class="cancel_btn" @click="cancel_edit">取消</button>
              </template>
              <button v-else class="edit_btn" @click="start_edit(user)">修改</button>
            </td>
          </tr>
          <tr v-if="store.users.length === 0">
            <td colspan="6" class="empty">暂无用户</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { use_admin_store } from '../stores/admin'

const store = use_admin_store()

const file_input = ref(null)
const selected_file = ref(null)
const importing = ref(false)
const import_msg = ref('')
const import_success = ref(false)
const import_mode = ref('new')

const show_import_form = ref(false)
const show_add_form = ref(false)
const manual_user = ref({ name: '', hire_date: '' })
const adding_user = ref(false)
const add_msg = ref('')
const add_success = ref(false)

const selected_users = ref([])
const editing_user = ref({ id: null, name: '', hire_date: '' })
const editing_id = ref(null)
const saving_user = ref(false)

const is_all_selected = computed(() => selected_users.value.length === store.users.length && store.users.length > 0)

const handle_file_change = (e) => {
  selected_file.value = e.target.files[0]
  import_msg.value = ''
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
      if (file_input.value) file_input.value.value = ''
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
    const result = await store.add_user(manual_user.value.name, manual_user.value.hire_date)
    if (result.success) {
      add_success.value = true
      add_msg.value = '添加用户成功'
      manual_user.value = { name: '', hire_date: '' }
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

const handle_batch_delete = async () => {
  if (selected_users.value.length === 0) return
  if (!confirm(`确定要删除选中的 ${selected_users.value.length} 个用户吗？`)) return

  try {
    const result = await store.delete_users(selected_users.value)
    if (result.success) {
      selected_users.value = []
      alert(`已删除 ${result.deleted_count} 个用户`)
    } else {
      alert(result.error || '删除失败')
    }
  } catch (err) {
    alert('服务器错误')
  }
}

const toggle_select_all = (e) => {
  if (e.target.checked) {
    selected_users.value = store.users.map(u => u.id)
  } else {
    selected_users.value = []
  }
}

const start_edit = (user) => {
  editing_id.value = user.id
  editing_user.value = { ...user }
}

const handle_save_edit = async () => {
  if (!editing_user.value || !editing_id.value) return
  saving_user.value = true
  try {
    const result = await store.update_user(editing_id.value, editing_user.value.name, editing_user.value.hire_date)
    if (result.success) {
      editing_id.value = null
      editing_user.value = { id: null, name: '', hire_date: '' }
    } else {
      alert(result.error || '更新失败')
    }
  } catch (err) {
    alert('服务器错误')
  } finally {
    saving_user.value = false
  }
}

const cancel_edit = () => {
  editing_id.value = null
  editing_user.value = { id: null, name: '', hire_date: '' }
}
</script>

<style scoped>
.import_section {
  padding: 20px 0;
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

.action_btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.action_btn.small {
  padding: 6px 12px;
  font-size: 13px;
}

.action_btn.primary {
  background-color: #67c23a;
  color: white;
}

.action_btn.primary:hover {
  background-color: #85ce61;
}

.action_btn:not(.primary) {
  background-color: #409eff;
  color: white;
}

.action_btn:not(.primary):hover {
  background-color: #66b1ff;
}

.form_panel {
  background-color: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.form_row {
  display: flex;
  gap: 15px;
  align-items: flex-end;
}

.form_row .form_group {
  flex: 1;
  margin-bottom: 0;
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
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.import_mode {
  margin: 15px 0;
}

.import_mode label {
  margin-right: 20px;
  cursor: pointer;
}

.import_mode input {
  margin-right: 5px;
}

.upload_area {
  margin-bottom: 20px;
  padding: 20px;
  border: 2px dashed #ddd;
  border-radius: 8px;
  text-align: center;
}

.upload_area p {
  color: #999;
  margin-top: 10px;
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

.delete_btn {
  padding: 6px 12px;
  background-color: #f56c6c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.delete_btn:hover {
  background-color: #f78989;
}

.users_list_section {
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.users_table {
  width: 100%;
  border-collapse: collapse;
}

.users_table th, .users_table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.users_table th {
  background-color: #f5f7fa;
  color: #666;
}

.users_table input[type="checkbox"] {
  cursor: pointer;
}

.edit_input {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  width: 100%;
}

.edit_btn {
  padding: 4px 10px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.edit_btn:hover {
  background-color: #66b1ff;
}

.save_btn, .cancel_btn {
  padding: 4px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-right: 5px;
}

.save_btn {
  background-color: #67c23a;
  color: white;
}

.save_btn:hover {
  background-color: #85ce61;
}

.cancel_btn {
  background-color: #909399;
  color: white;
}

.cancel_btn:hover {
  background-color: #a6a9ab;
}

.add_btn {
  padding: 10px 24px;
  background-color: #67c23a;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.add_btn:hover {
  background-color: #85ce61;
}

.add_btn:disabled {
  background-color: #b3e19d;
  cursor: not-allowed;
}

.import_btn {
  padding: 10px 24px;
  background-color: #409eff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.import_btn:hover:not(:disabled) {
  background-color: #66b1ff;
}

.import_btn:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}

.empty {
  text-align: center;
  color: #999;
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