<template>
  <div class="tags_page">
    <div class="page_header">
      <h2>标签管理</h2>
      <div class="header_actions">
        <el-button type="primary" @click="show_add_dialog = true">
          <el-icon><Plus /></el-icon>
          添加标签
        </el-button>
      </div>
    </div>

    <div class="filter_area">
      <el-radio-group v-model="filter_type" @change="handle_filter_change">
        <el-radio-button value="all">全部标签</el-radio-button>
        <el-radio-button value="admin">管理员标签</el-radio-button>
        <el-radio-button value="user">用户标签</el-radio-button>
      </el-radio-group>
    </div>

    <el-table :data="filtered_tags" stripe class="tags_table">
      <el-table-column prop="tag_name" label="标签名称" min-width="150" />
      <el-table-column label="类型" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.created_by === 'admin'" type="primary" size="small">管理员</el-tag>
          <el-tag v-else type="success" size="small">用户</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建者" min-width="120">
        <template #default="{ row }">
          <span v-if="row.created_by === 'admin'">系统</span>
          <span v-else>{{ row.user_name || '用户 ' + row.created_by }}</span>
        </template>
      </el-table-column>
      <el-table-column label="公开状态" width="120">
        <template #default="{ row }">
          <el-switch
            v-model="row.is_public"
            :active-value="1"
            :inactive-value="0"
            @change="handle_toggle_public(row)"
          />
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180" />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button type="danger" size="small" @click="handle_delete_tag(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加标签对话框 -->
    <el-dialog
      v-model="show_add_dialog"
      title="添加标签"
      width="400px"
    >
      <el-form :model="new_tag" label-width="80px">
        <el-form-item label="标签名称">
          <el-input v-model="new_tag.tag_name" placeholder="输入标签名称" />
        </el-form-item>
        <el-form-item label="是否公开">
          <el-switch v-model="new_tag.is_public" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="show_add_dialog = false">取消</el-button>
        <el-button type="primary" @click="handle_add_tag">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const all_tags = ref([])
const filter_type = ref('all')
const show_add_dialog = ref(false)
const new_tag = ref({
  tag_name: '',
  is_public: true
})

const filtered_tags = computed(() => {
  if (filter_type.value === 'admin') {
    return all_tags.value.filter(t => t.created_by === 'admin')
  } else if (filter_type.value === 'user') {
    return all_tags.value.filter(t => t.created_by !== 'admin')
  }
  return all_tags.value
})

const load_all_tags = async () => {
  try {
    const response = await fetch('/api/tags?user_id=admin&is_admin=1')
    if (response.ok) {
      all_tags.value = await response.json()
    }
  } catch (err) {
    console.error('加载标签失败:', err)
  }
}

const handle_add_tag = async () => {
  if (!new_tag.value.tag_name || new_tag.value.tag_name.trim() === '') {
    ElMessage.warning('请输入标签名称')
    return
  }

  try {
    const response = await fetch('/api/tags/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'admin',
        tag_name: new_tag.value.tag_name.trim(),
        is_public: 1
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success('添加成功')
      new_tag.value.tag_name = ''
      new_tag.value.is_public = true
      show_add_dialog.value = false
      await load_all_tags()
    } else {
      ElMessage.error(data.error || '添加失败')
    }
  } catch (err) {
    console.error('添加标签错误:', err)
    ElMessage.error('服务器错误')
  }
}

const handle_toggle_public = async (tag) => {
  try {
    const response = await fetch('/api/tags/update_public', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'admin',
        tag_id: tag.id,
        is_public: tag.is_public
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success(data.message)
    } else {
      ElMessage.error(data.error || '操作失败')
      // 恢复原状态
      tag.is_public = tag.is_public === 1 ? 0 : 1
    }
  } catch (err) {
    console.error('更新标签错误:', err)
    ElMessage.error('服务器错误')
    // 恢复原状态
    tag.is_public = tag.is_public === 1 ? 0 : 1
  }
}

const handle_delete_tag = async (tag) => {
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
        user_id: 'admin',
        tag_id: tag.id,
        is_admin: true
      })
    })
    const data = await response.json()
    if (response.ok) {
      ElMessage.success(data.message)
      await load_all_tags()
    } else {
      ElMessage.error(data.error || '删除失败')
    }
  } catch (err) {
    console.error('删除标签错误:', err)
    ElMessage.error('服务器错误')
  }
}

const handle_filter_change = () => {}

onMounted(() => {
  load_all_tags()
})
</script>

<style scoped>
.tags_page {
  padding: 10px;
}

.page_header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page_header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.filter_area {
  margin-bottom: 16px;
}

.tags_table {
  width: 100%;
}
</style>
