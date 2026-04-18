<template>
  <el-dialog 
    :model_value="visible" 
    title="修改备注" 
    width="420px" 
    @update:model_value="$emit('update:visible', $event)"
    @close="$emit('update:visible', false)"
  >
    <div class="edit_content" v-if="order.id">
      <div class="edit_info">
        <span class="edit_date">{{ order.order_date }}</span>
        <span class="edit_amount">¥{{ order.amount }}</span>
      </div>
      <el-input
        v-model="edit_remark"
        type="textarea"
        placeholder="请输入备注"
        :rows="3"
      />
    </div>
    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" @click="handle_confirm">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  order: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:visible', 'confirm'])

const edit_remark = ref('')

watch(() => props.visible, (new_val) => {
  if (new_val && props.order) {
    edit_remark.value = props.order.remark || ''
  }
})

function handle_confirm() {
  emit('confirm', {
    ...props.order,
    remark: edit_remark.value
  })
}
</script>

<style scoped>
.edit_info {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.edit_date {
  font-weight: 500;
  color: #303133;
}

.edit_amount {
  color: #e6a23c;
  font-weight: 500;
}
</style>